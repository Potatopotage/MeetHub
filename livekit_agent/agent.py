import os
import asyncio
import json
import logging
import time
import boto3
from typing import Optional, Dict, Any, List

from livekit import agents, rtc, api
import httpx

from config import AgentConfig
from models import RecordingSegment, SpeechBuffer
from database import MeetingDatabase
from livekit.plugins import deepgram
from livekit.protocol import egress as egress_protocol

logger = logging.getLogger(__name__)


class MeetingAgent:
    """회의 에이전트 - 녹화, STT, 요약 관리"""
    
    def __init__(
        self,
        room_id: str,
        host_id: int,
        file_path: str,
        room: rtc.Room,
        config: AgentConfig
    ):
        self.room_id = room_id
        # host_id는 현재 사용되지 않지만 시그니처 호환성을 위해 파라미터로 유지
        self.room = room
        self.config = config
        self.remaining = 0
        self.finalized = False
        self.file_path = file_path
        self.reportId = 0
        
        # Lock 추가
        self._recording_lock = asyncio.Lock()
        self._finalize_lock = asyncio.Lock()
        self._summary_lock = asyncio.Lock()
        self._stt_lock = asyncio.Lock()
        self._speaker_locks: Dict[str, asyncio.Lock] = {}
        self._speaker_locks_lock = asyncio.Lock()

        # event 발생
        self._completion_event = asyncio.Event()
        
        # 데이터베이스
        self.db = MeetingDatabase(f"meeting_{room_id}.db")
        
        # STT 설정 (Deepgram)
        self.stt = deepgram.STT(
            model=config.stt_model,
            language=config.stt_language,
            interim_results=True,
            endpointing_ms=250
        )
        
        # HTTP 클라이언트
        self.http_client = httpx.AsyncClient(timeout=600.0)
        
        # 녹화 상태
        self.is_recording = False
        self.recording_segments: List[RecordingSegment] = []
        self.current_segment: Optional[RecordingSegment] = None

        self.lkapi = api.LiveKitAPI(
            url=config.livekit_url,
            api_key=config.livekit_api_key,
            api_secret=config.livekit_api_secret
        )
        
        # 발언 버퍼 (화자별)
        self.speech_buffers: Dict[str, SpeechBuffer] = {}
        
        # 5분 단위 요약
        self.last_summary_time: float = 0.0
        
        # STT 스트림 관리
        self.active_stt_streams: Dict[str, asyncio.Task] = {}
        self.stt_stream_objects: Dict[str, Any] = {}
        self.start_stt_streams: Dict[str, float] = {}

        self.non_recording_duration: float = 0
        self.non_recording_time: float = time.time()

        self.agent_start_time: float = time.time()

        # 비동기 DB Write 큐
        self.db_write_queue: asyncio.Queue = asyncio.Queue()
        self.db_writer_task: Optional[asyncio.Task] = None

        # 오디오 믹싱 및 트랙 관리
        self._mixed_audio_track: Optional[rtc.LocalAudioTrack] = None
        self._audio_source: Optional[rtc.AudioSource] = None
        self._host_video_track_sid: Optional[str] = None
        self._participant_audio_streams: Dict[str, rtc.AudioStream] = {}

        logger.info(f"✅ MeetingAgent initialized - Room: {room_id}")
    
    async def initialize(self):
        """초기화"""
        await self.db.connect()
        self.setup_event_listeners()

        # DB Writer 워커 시작
        self.db_writer_task = asyncio.create_task(self._db_writer_worker())
        logger.info("✅ DB Writer worker started")

        logger.info("✅ MeetingAgent ready")

    async def initialize_participant_count(self):
        """방에 연결된 후 초기 참가자 수 카운팅"""
        async with self._finalize_lock:
            # remote_participants는 dict 형태 {identity: participant}
            current_participants = len(self.room.remote_participants)
            self.remaining = current_participants
            logger.info(f"📊 Initial participant count: {self.remaining}")

            # 각 참가자에 대해 로그 출력
            for identity, participant in self.room.remote_participants.items():
                logger.info(f"   - {participant.name or participant.identity} (kind: {participant.kind})")

            # Agent 자신은 제외 (local_participant)
            if self.room.local_participant:
                logger.info(f"   - [Agent] {self.room.local_participant.identity} (local)")

            logger.info(f"✅ Participant count initialized to {self.remaining}")
    
    async def cleanup(self):
        """
        리소스 정리 - 방 연결 종료 후 실행
        각 단계는 독립적으로 실행되며, 하나가 실패해도 다음 단계를 계속 진행
        """
        logger.info("🧹 Starting cleanup process...")
        cleanup_errors = []

        # 2. 데이터베이스 연결 종료 (논블로킹)
        try:
            logger.info("Closing database connection...")
            # close()는 백그라운드에서 실행되므로 즉시 리턴
            await self.db.close()
            logger.info("   ✅ Database close initiated")
        except Exception as e:
            logger.error(f"   ❌ Error closing database: {e}")
            cleanup_errors.append(f"Database: {e}")

        # 3. HTTP 클라이언트 종료
        try:
            logger.info("Closing HTTP client...")
            await self.http_client.aclose()
            logger.info("   ✅ HTTP client closed")
        except Exception as e:
            logger.error(f"   ❌ Error closing HTTP client: {e}")
            cleanup_errors.append(f"HTTP client: {e}")

        # 4. LiveKit API 클라이언트 종료
        try:
            logger.info("Closing LiveKit API client...")
            await self.lkapi.aclose()
            logger.info("   ✅ LiveKit API client closed")
        except Exception as e:
            logger.error(f"   ❌ Error closing LiveKit API: {e}")
            cleanup_errors.append(f"LiveKit API: {e}")

        # 5. 정리 결과 요약
        if cleanup_errors:
            logger.warning(f"⚠️  Cleanup completed with {len(cleanup_errors)} error(s):")
            for error in cleanup_errors:
                logger.warning(f"   - {error}")
        else:
            logger.info("✅ MeetingAgent cleaned up successfully (no errors)")

        logger.info("🧹 Cleanup process finished")

    async def _db_writer_worker(self):
        """DB Write 전용 워커 - 큐에서 작업을 가져와 순차 처리"""
        logger.info("🔧 DB Writer worker started")
        processed_count = 0

        try:
            while True:
                # 큐에서 작업 가져오기
                item = await self.db_write_queue.get()

                # 종료 신호 체크
                if item is None:
                    logger.info(f"🛑 DB Writer received shutdown signal (processed {processed_count} items)")
                    self.db_write_queue.task_done()
                    break

                # DB Write 처리
                try:
                    write_type = item.get("type")

                    if write_type == "transcript":
                        await self.db.add_transcript(
                            room_id=item["room_id"],
                            speaker_id=item["speaker_id"],
                            speaker_name=item["speaker_name"],
                            text=item["text"],
                            start_time=item["start_time"],
                            end_time=item["end_time"],
                            recording_timestamp=item["recording_timestamp"],
                            segment_number=item["segment_number"]
                        )
                        processed_count += 1
                        logger.debug(f"💾 DB Write completed ({processed_count}): [{item['speaker_name']}] {item['text'][:30]}...")

                    elif write_type == "summary_5min":
                        await self.db.add_5min_summary(
                            room_id=item["room_id"],
                            summary=item["summary"]
                        )
                        processed_count += 1
                        logger.debug(f"💾 DB Write completed ({processed_count}): 5min summary")

                    else:
                        logger.warning(f"⚠️  Unknown DB write type: {write_type}")

                except Exception as e:
                    logger.error(f"❌ DB Write error: {e}")
                    # 에러가 발생해도 계속 진행 (큐의 다음 작업 처리)

                finally:
                    # 작업 완료 표시 (join을 위해 필수)
                    self.db_write_queue.task_done()

        except asyncio.CancelledError:
            logger.info("🛑 DB Writer worker cancelled")
            raise
        except Exception as e:
            logger.error(f"❌ DB Writer worker unexpected error: {e}")

        logger.info(f"✅ DB Writer worker stopped (total processed: {processed_count})")

    async def wait_for_completion(self):
        await self._completion_event.wait()

    async def _get_speaker_lock(self, speaker_id: str) -> asyncio.Lock:
        """화자별 lock 가져오기 (없으면 생성)"""
        async with self._speaker_locks_lock:
            if speaker_id not in self._speaker_locks:
                self._speaker_locks[speaker_id] = asyncio.Lock()
            return self._speaker_locks[speaker_id]
    
    def setup_event_listeners(self):
        """이벤트 리스너 설정"""
        @self.room.on("participant_connected")
        def on_join(participant):
            asyncio.create_task(self.handle_participant_join(participant))

        @self.room.on("participant_disconnected")
        def on_leave(participant):
            asyncio.create_task(self.handle_participant_leave(participant))
        
        @self.room.on("track_published")
        def on_track_published(
            publication: rtc.RemoteTrackPublication,
            participant: rtc.RemoteParticipant
        ):
            """트랙 발행 감지 - host_composite_track 저장"""
            if publication.kind == rtc.TrackKind.KIND_VIDEO and publication.name == "host_composite_track":
                logger.info(f"📹 Host composite video track published: {publication.sid}")
                self._host_video_track_sid = publication.sid

        @self.room.on("track_subscribed")
        def on_track_subscribed(
            track: rtc.Track,
            publication: rtc.TrackPublication,
            participant: rtc.RemoteParticipant
        ):
            """오디오 트랙 구독 시 STT 시작 및 믹싱 추가"""
            if track.kind == rtc.TrackKind.KIND_AUDIO:
                logger.info(f"🎤 Audio track subscribed: {participant.identity}")
                asyncio.create_task(self._start_stt_stream(track, participant))
                asyncio.create_task(self._add_audio_to_mixer(track, participant))

        @self.room.on("track_unsubscribed")
        def on_track_unsubscribed(
            track: rtc.Track,
            publication: rtc.TrackPublication,
            participant: rtc.RemoteParticipant
        ):
            """오디오 트랙 구독 해제"""
            if track.kind == rtc.TrackKind.KIND_AUDIO:
                logger.info(f"🔇 Audio track unsubscribed: {participant.identity}")
                asyncio.create_task(self._cleanup_stt_stream(participant.identity))
                asyncio.create_task(self._remove_audio_from_mixer(participant.identity))
        
        @self.room.on("data_received")
        def on_data_received(data_packet: rtc.DataPacket):
            """데이터 수신 - 녹화 제어 명령"""

            logger.info("=" * 60)
            logger.info("📨 DATA RECEIVED!")
            logger.info(f"   Size: {len(data_packet.data)} bytes")
            logger.info(f"   Topic: '{data_packet.topic}'")
            logger.info(f"   Kind: {data_packet.kind}")
            logger.info(f"   Participant: {data_packet.participant.identity if data_packet.participant else 'Server'}")
            logger.info(f"   Raw data: {data_packet.data[:200]}")
            logger.info("=" * 60)

            try:
                payload = json.loads(data_packet.data.decode())
                command = payload.get("command")
                
                if command == "start_recording":
                    segment_number = payload.get("segment_number", 1)
                    file_path = self.file_path
                    asyncio.create_task(
                        self._handle_start_recording_command(segment_number, file_path)
                    )
                elif command == "stop_recording":
                    asyncio.create_task(
                        self._handle_stop_recording_command()
                    )
                    
            except Exception as e:
                logger.error(f"❌ Error processing data packet: {e}")
        
        logger.info("✅ Event listeners registered")
    
    async def handle_participant_join(self, participant):
        async with self._finalize_lock:
            self.remaining += 1
            logger.info(f"{participant.identity} joined. Remaining: {self.remaining}")

    async def handle_participant_leave(self, participant):
        async with self._finalize_lock:
            self.remaining -= 1
            logger.info(f"{participant.identity} left. Remaining: {self.remaining}")
            if self.remaining <= 0 and not self.finalized:
                self.finalized = True
                asyncio.create_task(self.finalize_meeting())

    async def _start_stt_stream(self, track, participant):
        """STT 스트림 시작 (lock 보호)"""
        async with self._stt_lock:
            if participant.identity in self.active_stt_streams:
                logger.warning(f"STT stream already exists for {participant.identity}")
                return

            task = asyncio.create_task(
                self._stt_stream_with_retry(track, participant)
            )
            self.start_stt_streams[participant.identity] = time.time() - self.agent_start_time
            self.active_stt_streams[participant.identity] = task

    async def _stt_stream_with_retry(self, track, participant, max_retries: int = 5):
        """STT 스트림 래퍼 - 연결 끊기면 재시작"""
        retry_count = 0

        while retry_count < max_retries:
            try:
                await self.process_audio_track(track, participant)

                # 참가자가 아직 방에 있는데 STT가 끝났으면 재시작
                if participant.identity in [p.identity for p in self.room.remote_participants.values()]:
                    retry_count += 1
                    logger.warning(f"⚠️ STT stream ended unexpectedly for {participant.identity} (retry {retry_count}/{max_retries})")
                    if retry_count < max_retries:
                        await asyncio.sleep(1.0)
                        logger.info(f"🔄 Restarting STT stream for {participant.identity}")
                        continue
                # 참가자가 나갔으면 정상 종료
                break

            except asyncio.CancelledError:
                raise
            except Exception as e:
                retry_count += 1
                logger.warning(f"⚠️ STT stream error for {participant.identity} (retry {retry_count}/{max_retries}): {e}")

                if retry_count < max_retries:
                    await asyncio.sleep(1.0)
                    logger.info(f"🔄 Restarting STT stream for {participant.identity}")
                else:
                    logger.error(f"❌ STT stream exhausted retries for {participant.identity}")

    async def _cleanup_stt_stream(self, identity: str):
        """STT 스트림 정리 (lock 보호)"""
        async with self._stt_lock:
            task = self.active_stt_streams.pop(identity, None)
            stt_stream = self.stt_stream_objects.pop(identity, None)
            self.start_stt_streams.pop(identity, None)

        try:
          # 1. STT 스트림 먼저 닫기 ⭐ 순서 변경
            if stt_stream:
                try:
                    await stt_stream.aclose()
                except Exception as e:
                    logger.debug(f"STT stream close error: {e}")

          # 2. Task 취소
            if task and not task.done():
                try:
                    # ⭐ cancel 하지 않고 자연스럽게 종료될 때까지 대기
                    await asyncio.wait_for(task, timeout=1.5)
                    # 정상 종료됨!
                except asyncio.TimeoutError:
                    task.cancel()
                    try:
                        await task
                    except asyncio.CancelledError:
                        pass

        except Exception as e:
            logger.debug(f"Cleanup error for {identity}: {e}")

    async def _setup_audio_mixer(self):
        """오디오 믹서 초기화 및 muted local track publish"""
        if self._mixed_audio_track:
            logger.warning("Audio mixer already set up")
            return

        try:
            # AudioSource 생성 (48kHz, mono)
            self._audio_source = rtc.AudioSource(
                sample_rate=48000,
                num_channels=1
            )

            # Local audio track 생성
            self._mixed_audio_track = rtc.LocalAudioTrack.create_audio_track(
                "recording_audio_mix",
                self._audio_source
            )

            # Publish track
            options = rtc.TrackPublishOptions(
                source=rtc.TrackSource.SOURCE_MICROPHONE
            )
            await self.room.local_participant.publish_track(
                self._mixed_audio_track,
                options
            )
            
            logger.info(f"✅ Mixed audio track published (muted): {self._mixed_audio_track.sid}")

        except Exception as e:
            logger.error(f"❌ Failed to setup audio mixer: {e}")
            self._mixed_audio_track = None
            self._audio_source = None

    async def _add_audio_to_mixer(self, track: rtc.AudioTrack, participant: rtc.RemoteParticipant):
        """참가자 오디오를 믹서에 추가"""
        try:
            # 믹서가 없으면 초기화
            if not self._mixed_audio_track:
                await self._setup_audio_mixer()

            # AudioStream 생성 및 저장
            audio_stream = rtc.AudioStream(track)
            self._participant_audio_streams[participant.identity] = audio_stream

            # 오디오 믹싱 태스크 시작
            asyncio.create_task(self._mix_audio_stream(participant.identity, audio_stream))

            logger.info(f"🎵 Added {participant.identity} to audio mixer")

        except Exception as e:
            logger.error(f"❌ Failed to add audio to mixer for {participant.identity}: {e}")

    async def _mix_audio_stream(self, identity: str, audio_stream: rtc.AudioStream):
        """오디오 스트림을 믹싱하여 AudioSource로 전송"""
        try:
            async for audio_frame_event in audio_stream:
                if self._audio_source and identity in self._participant_audio_streams:
                    try:
                        # AudioSource로 프레임 전송
                        await self._audio_source.capture_frame(audio_frame_event.frame)
                    except Exception as frame_error:
                        # InvalidState 에러 등 프레임 캡처 실패 시 로그만 남기고 계속 진행
                        logger.debug(f"Frame capture failed for {identity}: {frame_error}")
                        # 연속적인 실패 방지를 위해 짧은 대기
                        if "InvalidState" in str(frame_error):
                            break

        except asyncio.CancelledError:
            logger.debug(f"Audio mixing cancelled for {identity}")
        except Exception as e:
            logger.error(f"❌ Error mixing audio for {identity}: {e}")
        finally:
            logger.debug(f"Audio mixing stopped for {identity}")

    async def _remove_audio_from_mixer(self, identity: str):
        """참가자 오디오를 믹서에서 제거"""
        try:
            audio_stream = self._participant_audio_streams.pop(identity, None)
            if audio_stream:
                try:
                    await audio_stream.aclose()
                except Exception:
                    pass
                logger.info(f"🔇 Removed {identity} from audio mixer")

        except Exception as e:
            logger.error(f"❌ Failed to remove audio from mixer for {identity}: {e}")

    async def _stop_egress_with_retry(self, egress_id: str, max_retries: int = 3):
        """
        Egress 중지 - 재시도 로직 포함

        Args:
            egress_id: 중지할 Egress ID
            max_retries: 최대 재시도 횟수 (기본값: 3)

        Raises:
            Exception: 모든 재시도 실패 시
        """
        last_error = None

        for attempt in range(max_retries):
            try:
                logger.debug(f"   Stopping Egress {egress_id} (attempt {attempt + 1}/{max_retries})...")
                request = egress_protocol.StopEgressRequest(egress_id=egress_id)
                await self.lkapi.egress.stop_egress(request)
                logger.debug(f"   ✅ Egress {egress_id} stopped successfully on attempt {attempt + 1}")
                return  # 성공

            except api.APIException as e:
                last_error = e
                logger.warning(f"   ⚠️ Attempt {attempt + 1}/{max_retries} failed: {e}")

                # 마지막 시도가 아니면 대기 후 재시도
                if attempt < max_retries - 1:
                    wait_time = 1 * (attempt + 1)  # 1초, 2초, 3초...
                    logger.debug(f"   Waiting {wait_time}s before retry...")
                    await asyncio.sleep(wait_time)

            except Exception as e:
                last_error = e
                logger.warning(f"   ⚠️ Unexpected error on attempt {attempt + 1}/{max_retries}: {e}")

                if attempt < max_retries - 1:
                    wait_time = 1 * (attempt + 1)
                    await asyncio.sleep(wait_time)

        # 모든 재시도 실패
        error_msg = f"Failed to stop Egress {egress_id} after {max_retries} attempts: {last_error}"
        logger.error(f"   ❌ {error_msg}")
        raise Exception(error_msg)

    async def _handle_start_recording_command(self, segment_number: int, file_path: str):
        """녹화 시작 명령 처리"""
        await self.start_recording(segment_number, file_path)

    async def _handle_stop_recording_command(self):
        """녹화 중지 명령 처리"""
        await self.stop_recording()

    async def process_audio_track(
        self,
        track: rtc.AudioTrack,
        participant: rtc.RemoteParticipant
    ):
        """오디오 트랙 처리 및 STT (항상 동작)"""
        logger.info(f"🎙️ Starting STT for {participant.identity}")

        # STT 시작 시간 가져오기
        async with self._stt_lock:
            stt_start_time = self.start_stt_streams.get(participant.identity, 0)

        stt_stream = None
        push_task = None

        try:
            audio_stream = rtc.AudioStream(track)
            stt_stream = self.stt.stream()

            # stt_stream_objects에 추가
            async with self._stt_lock:
                self.stt_stream_objects[participant.identity] = stt_stream

            async def push_audio():
                try:
                    async for audio_frame_event in audio_stream:
                        try:
                            stt_stream.push_frame(audio_frame_event.frame)
                        except RuntimeError as e:
                            if "input ended" in str(e):
                                logger.debug(f"STT stream closed, stopping push")
                                break
                            raise
                except Exception as e:
                    logger.error(f"Unexpected error in push_audio: {e}")

            push_task = asyncio.create_task(push_audio())

            async for event in stt_stream:
                # STT 이벤트 처리
                if isinstance(event, agents.stt.SpeechEvent):
                    alternative = event.alternatives[0] if event.alternatives else None

                    if not alternative or not alternative.text.strip():
                        continue

                    # 1. INTERIM TRANSCRIPT - 실시간 자막으로 즉시 전송
                    if event.type == agents.stt.SpeechEventType.INTERIM_TRANSCRIPT:
                        await self.send_realtime_caption({
                            "speaker_id": participant.identity,
                            "speaker_name": participant.name or participant.identity,
                            "text": alternative.text,
                            "is_final": False
                        })

                        # 버퍼에 현재 문장 업데이트 (녹화 중일 때만)
                        if self.is_recording:
                            # STT 절대 시간 계산 (agent 시작 기준)
                            stt_absolute_start = self.agent_start_time + stt_start_time + alternative.start_time
                            stt_absolute_end = self.agent_start_time + stt_start_time + alternative.end_time

                            # 현재 녹화 세그먼트 기준 상대 시간으로 변환
                            recording_start = stt_absolute_start - self.current_segment.start_timestamp
                            recording_end = stt_absolute_end - self.current_segment.start_timestamp

                            await self.update_speech_buffer(
                                speaker_id=participant.identity,
                                speaker_name=participant.name or participant.identity,
                                text=alternative.text,
                                start_time=recording_start,
                                end_time=recording_end,
                                is_final=False
                            )

                    # 2. FINAL TRANSCRIPT - 문장 확정 및 버퍼에 추가
                    elif event.type == agents.stt.SpeechEventType.FINAL_TRANSCRIPT:
                        # 녹화 중일 때만 타임스탬프 계산
                        recording_timestamp = None
                        if self.is_recording:
                            stt_absolute_end = self.agent_start_time + stt_start_time + alternative.end_time
                            recording_timestamp = stt_absolute_end - self.current_segment.start_timestamp

                        await self.send_realtime_caption({
                            "speaker_id": participant.identity,
                            "speaker_name": participant.name or participant.identity,
                            "text": alternative.text,
                            "is_final": True,
                            "timestamp": recording_timestamp,
                            "is_recording": self.is_recording
                        })

                        # 버퍼에 문장 확정 (녹화 중일 때만)
                        if self.is_recording:
                            # STT 절대 시간 계산 (agent 시작 기준)
                            stt_absolute_start = self.agent_start_time + stt_start_time + alternative.start_time
                            stt_absolute_end = self.agent_start_time + stt_start_time + alternative.end_time

                            # 현재 녹화 세그먼트 기준 상대 시간으로 변환
                            recording_start = stt_absolute_start - self.current_segment.start_timestamp
                            recording_end = stt_absolute_end - self.current_segment.start_timestamp

                            await self.update_speech_buffer(
                                speaker_id=participant.identity,
                                speaker_name=participant.name or participant.identity,
                                text=alternative.text,
                                start_time=recording_start,
                                end_time=recording_end,
                                is_final=True
                            )

            # STT 스트림이 정상 종료된 경우 (루프 탈출)
            logger.warning(f"⚠️ STT stream ended naturally for {participant.identity} - stream may have closed")

        except asyncio.CancelledError:
            logger.info(f"🛑 STT cancelled for {participant.identity}")
            raise
        except Exception as e:
            logger.error(f"❌ STT error for {participant.identity}: {e}", exc_info=True)
        finally:

            if push_task and not push_task.done():
                push_task.cancel()
                try:
                    await asyncio.wait_for(push_task, timeout=1.0)
                except (asyncio.CancelledError, asyncio.TimeoutError):
                    pass
            
            if stt_stream:
                try:
                    await stt_stream.aclose()
                except Exception:
                    pass
            
            if audio_stream:
                try:
                    await audio_stream.aclose()
                except Exception:
                    pass
            
            # 3. 딕셔너리 정리
            async with self._stt_lock:
                self.stt_stream_objects.pop(participant.identity, None)

            logger.info(f"🔇 STT processing ended for {participant.identity}")
    
    async def update_speech_buffer(
        self,
        speaker_id: str,
        speaker_name: str,
        text: str,
        start_time: float,
        end_time: float,
        is_final: bool
    ):
        """화자별 버퍼 업데이트"""
        speaker_lock = await self._get_speaker_lock(speaker_id)
        async with speaker_lock:
            # 화자별 버퍼 가져오기 (없으면 생성)
            if speaker_id not in self.speech_buffers:
                self.speech_buffers[speaker_id] = SpeechBuffer(speaker_id, speaker_name)
            
            buffer = self.speech_buffers[speaker_id]
            
            if is_final:
                # 문장 확정 전에 gap 체크
                if buffer.check_gap(start_time, self.config.speech_gap_threshold):
                    logger.info(f"⏸️ Speech gap detected for [{speaker_name}], flushing buffer")
                    await self._flush_speech_buffer_internal(speaker_id)
                
                # 문장 확정
                added = buffer.finalize_current_sentence(text, end_time)
                
                if added:
                    logger.info(
                        f"✅ Sentence finalized [{speaker_name}]: {text[:50]}... "
                        f"(buffer: {len(buffer.sentences)}/{self.config.max_buffer_sentences})"
                    )
                
                # 최대 문장 수에 도달하면 버퍼 플러시
                if buffer.should_flush(max_sentences=self.config.max_buffer_sentences):
                    logger.info(f"📦 Buffer full for [{speaker_name}], flushing")
                    await self._flush_speech_buffer_internal(speaker_id)
            
            else:
                # 임시 결과 - 현재 문장 업데이트만
                buffer.update_current_sentence(text, start_time, end_time)
    
    async def _flush_speech_buffer_internal(self, speaker_id: str):
        """내부용 - lock 없이 버퍼 플러시 (update_speech_buffer에서 호출)

        DB write는 큐로 전송하므로 블로킹되지 않음
        """
        if speaker_id not in self.speech_buffers:
            return

        buffer = self.speech_buffers[speaker_id]

        if not buffer.sentences:
            return

        # 버퍼의 모든 문장을 하나로 병합
        merged_text, start_time, end_time = buffer.get_merged_transcript()

        # Recording timestamp 계산
        recording_timestamp = self.get_recording_timestamp(start_time)

        # 현재 세그먼트 번호 가져오기
        segment_number = self.current_segment.segment_number if self.current_segment else 1

        # DB Write를 큐에 추가 (논블로킹)
        await self.db_write_queue.put({
            "type": "transcript",
            "room_id": self.room_id,
            "speaker_id": buffer.speaker_id,
            "speaker_name": buffer.speaker_name,
            "text": merged_text,
            "start_time": start_time,
            "end_time": end_time,
            "recording_timestamp": recording_timestamp,
            "segment_number": segment_number
        })

        logger.info(
            f"📦 Queued buffer [{buffer.speaker_name}]: "
            f"{len(buffer.sentences)} sentences, {end_time - start_time:.2f}s\n"
            f"   Text: {merged_text[:100]}..."
        )

        buffer.clear()

        # 5분 단위 요약 체크
        asyncio.create_task(self.check_and_summarize())
    
    async def flush_speech_buffer(self, speaker_id: str):
        """특정 화자의 버퍼를 DB에 저장"""
        speaker_lock = await self._get_speaker_lock(speaker_id)
        async with speaker_lock:
            await self._flush_speech_buffer_internal(speaker_id)
    
    async def flush_all_speech_buffers(self):
        """모든 화자의 버퍼 플러시 (병렬 처리)"""
        async with self._speaker_locks_lock:
            speaker_ids = list(self.speech_buffers.keys())

        # DB write가 큐이므로 병렬 플러시 안전
        if speaker_ids:
            tasks = [self.flush_speech_buffer(sid) for sid in speaker_ids]
            results = await asyncio.gather(*tasks, return_exceptions=True)

            # 예외 발생 확인 및 로깅
            for idx, result in enumerate(results):
                if isinstance(result, Exception):
                    logger.error(f"❌ Error flushing buffer for {speaker_ids[idx]}: {result}")
    
    def get_recording_timestamp(self, current_timestamp: float) -> float:
        """현재 시간을 녹화 타임스탬프로 변환 (세그먼트 내 상대 시간)"""
        if not self.current_segment:
            return 0.0
        
        # 현재 세그먼트 시작부터의 경과 시간만 계산 (0초부터 시작)
        segment_elapsed = current_timestamp - self.current_segment.start_timestamp
        return segment_elapsed
    
    async def send_realtime_caption(self, caption: Dict[str, Any]):
        """실시간 자막 브로드캐스트"""
        try:
            data = json.dumps({
                "type": "caption",
                "data": caption
            }).encode()
            
            await self.room.local_participant.publish_data(
                data,
                reliable=False
            )
            # 디버깅 로그 추가
            logger.debug(f"📡 Caption sent: {caption['text'][:30]}... (final={caption['is_final']})")
        except Exception as e:
            logger.error(f"❌ Error sending caption: {e}")
    
    async def start_recording(
        self,
        segment_number: int,
        file_path: Optional[str] = None
    ):
        """녹화 시작 - Track Composite 방식"""
        async with self._recording_lock:
            if self.is_recording:
                logger.warning("⚠️ Already recording")
                return

            # 0. 필수 트랙 확인
            if not self._host_video_track_sid:
                logger.error("❌ Host video track not available yet")
                return

            if not self._mixed_audio_track:
                logger.warning("⚠️ Mixed audio track not ready, initializing...")
                await self._setup_audio_mixer()

            if not self._mixed_audio_track:
                logger.error("❌ Failed to setup audio mixer")
                return

            # 1. Egress Output 설정 (S3)
            output_config = egress_protocol.S3Upload(
                access_key=self.config.s3_access_key,
                secret=self.config.s3_secret_key,
                region=self.config.s3_region,
                bucket=self.config.s3_bucket
            )

            file_output = egress_protocol.SegmentedFileOutput(
                s3=output_config,
                filename_prefix=file_path + f"/segment_{int(segment_number):04d}",
                playlist_name=f"playlist_{segment_number}.m3u8",
                segment_duration=10
            )

            # 2. Track Composite Egress 요청 객체 생성
            egress_request = egress_protocol.TrackCompositeEgressRequest(
                room_name=self.room_id,
                video_track_id=self._host_video_track_sid,  # 프론트의 비디오
                audio_track_id=self._mixed_audio_track.sid,  # Agent의 믹싱 오디오
                segment_outputs=[file_output]
            )

            egress_response: Optional[api.EgressInfo] = None

            try:
                # 3. Egress 시작 요청 (녹화 시작 API 호출)
                logger.info(f"📤 Starting Track Composite Egress...")
                logger.info(f"   Video Track: {self._host_video_track_sid}")
                logger.info(f"   Audio Track: {self._mixed_audio_track.sid}")
                egress_response = await self.lkapi.egress.start_track_composite_egress(egress_request)
                # Egress ID 업데이트 (실제 녹화 ID)
                egress_id = egress_response.egress_id

                logger.info(f"✅ LiveKit Track Composite Egress started. ID: {egress_id}")

            except Exception as e:
                logger.error(f"❌ Failed to start LiveKit Egress: {e}")
                # 녹화 시작 실패 시 에이전트의 녹화 상태를 변경하지 않습니다.
                return

            # 새 세그먼트 생성
            self.current_segment = RecordingSegment(
                segment_number=segment_number,
                start_timestamp=time.time(),
                egress_id=egress_id
            )
            self.current_segment.start_offset = 0.0

            self.recording_segments.append(self.current_segment)
            self.is_recording = True

            # 비녹화 시간 누적 (recording_lock 안에서 수정)
            self.non_recording_duration += time.time() - self.non_recording_time

            # 요약 시작 시간 설정
            self.last_summary_time = time.time() - self.agent_start_time - self.non_recording_duration

        logger.info(
            f"🔴 Recording started - Segment #{segment_number}, "
            f"EgressID: {egress_id}, FilePath: {file_path}"
        )
    
    async def stop_recording(self):
        """녹화 중지"""
        async with self._recording_lock:
            if not self.is_recording:
                logger.warning("⚠️ Not recording")
                return
            
            # 모든 버퍼 플러시
            await self.flush_all_speech_buffers()
            
            if self.current_segment:
                # 중지 시점에 egress_id를 사용하기 위해 current_segment 확인
                egress_to_stop = self.current_segment.egress_id

                # LiveKit Egress 중지 API 호출 (재시도 로직 포함)
                if egress_to_stop:
                    try:
                        logger.info(f"📤 Stopping Egress ID: {egress_to_stop}")
                        await self._stop_egress_with_retry(egress_to_stop, max_retries=3)
                        logger.info(f"✅ Egress ID {egress_to_stop} stopped successfully")
                    except Exception as e:
                        logger.error(f"❌ Failed to stop Egress ID {egress_to_stop} after all retries: {e}")
                        # Egress 중지 실패해도 녹화 상태는 변경

                self.current_segment.end_timestamp = time.time()
                duration = self.current_segment.end_timestamp - self.current_segment.start_timestamp
                logger.info(
                    f"⏹️ Recording stopped - Segment #{self.current_segment.segment_number}, "
                    f"Duration: {duration:.2f}s, EgressID: {self.current_segment.egress_id}"
                )

            asyncio.create_task(self.generate_5min_summary())
            self.is_recording = False
            self.current_segment = None

            # 비녹화 시작 시간 기록 (recording_lock 안에서 수정)
            self.non_recording_time = time.time()
    
    async def check_and_summarize(self):
        logger.info("check_and_summarize")
        """5분 경과 체크 및 요약 생성"""
        async with self._summary_lock:
            logger.info("summary_lock acquire")
            logger.info(f"is_recording:{self.is_recording}, last_summary_time:{self.last_summary_time}")
            if not self.is_recording:
                return

            # 시간 계산 (float 읽기는 atomic)
            current_time = time.time() - self.agent_start_time - self.non_recording_duration
            elapsed = current_time - self.last_summary_time
            logger.info(f"elapsed time: {elapsed}")

            if elapsed >= self.config.summary_interval:
                logger.info("⏰ 5 minutes elapsed, generating summary...")
                asyncio.create_task(self.generate_5min_summary())
    
    async def generate_5min_summary(self):
        """5분 단위 요약 생성"""
        async with self._summary_lock:
            # 지난 5분간의 자막 조회
            transcripts = await self.db.get_transcripts_since(
                room_id=self.room_id,
                since_time=self.last_summary_time
            )
            if (not transcripts or len(transcripts) < 5):
                logger.info("No transcripts to summarize")
                return
            
            # 자막 텍스트 생성
            transcript_text = "\n".join([
                f"[{t['speaker_name']}] {t['text']}"
                for t in transcripts
            ])
            
            # 요약 생성
            summary = await self.summarize_text(transcript_text, is_final=False)

            # 현재 시간 계산 (float 읽기는 atomic)
            current_time = time.time() - self.agent_start_time - self.non_recording_duration

            # DB Write를 큐에 추가 (논블로킹)
            await self.db_write_queue.put({
                "type": "summary_5min",
                "room_id": self.room_id,
                "summary": summary
            })

            self.last_summary_time = current_time
            
            # 프론트엔드로 전송
            await self.send_5min_summary(summary)
            
            logger.info(f"📝 5-minute summary generated")
    
    async def send_5min_summary(self, summary: str):
        """5분 요약 브로드캐스트"""
        try:
            data = json.dumps({
                "type": "summary_5min",
                "data": {
                    "last_summary_time": self.last_summary_time,
                    "summary": summary
                }
            }).encode()
            
            await self.room.local_participant.publish_data(
                data,
                reliable=True
            )
        except Exception as e:
            logger.error(f"❌ Error sending summary: {e}")
    
    async def summarize_text(self, text: str, is_final: bool = False) -> str:
        """텍스트 요약"""
        system_prompt = """
        당신은 회의 내용을 요약하는 전문가입니다.
        내용이 충분하지 않은 경우에는 발화 내용을 인용하여 간단하게 요약을 완성하세요.
        """
        
        if is_final:
            user_prompt = f"""다음 회의 내용을 종합적으로 요약하고, 주요 키워드를 5가지 이하로 추출하여 주세요.
    요약 내용에는 주요 안건, 결정사항, 결론을 포함해주세요.
    출력 형식은 출력 예시의 형태대로 json 형식으로 주세요.

    회의 내용:
    {text}

    출력 예시:
    {{
        "keyword": ["키워드 1", "키워드 2", ... ],
        "content": "요약 내용"
    }}
    """
        else:
            user_prompt = f"""다음은 회의의 일부 내용입니다. 핵심 내용을 간결하게 요약하여 한 줄의 Topic 단위로 구분하고, 출력 예시의 형태(unordered list)로 응답을 주세요.

    회의 내용:
    {text}

    출력 예시:
    - 채팅 기능 도입 및 내용에 맞춘 입력 수용 여부 확인
    - 발표 준비: 발표 시간을 1분으로 조정
    - 기술 이슈: Jenkins의 config파일에서 포트 변경 반영
    - 요약 작성 필요성 강조

    """
        
        try:
            header = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.config.openai_api_key}"
            }

            body = {
                "model": self.config.llm_model,
                "messages": [
                    {
                        "role": "developer",
                        "content": system_prompt
                    },
                    {
                        "role": "user",
                        "content": user_prompt
                    }
                ]
            }

            response = await self.http_client.post(
                url=self.config.llm_base_url,
                headers=header,
                json=body
            )

            # HTTP 에러 체크
            response.raise_for_status()

            result = response.json()
            content = result["choices"][0]["message"]["content"].strip()
            logger.info(f'Response : {content}')

            return content

        except httpx.HTTPStatusError as e:
            logger.error(f"❌ HTTP error generating summary: {e.response.status_code} - {e.response.text}")
            return '{"keyword": [],"content": "요약 내용 없음"}'
        except (KeyError, IndexError) as e:
            logger.error(f"❌ Error parsing LLM response: {e}")
            return '{"keyword": [],"content": "요약 내용 없음"}'
        except Exception as e:
            logger.error(f"❌ Error generating summary: {type(e).__name__}: {str(e)}")
            return '{"keyword": [],"content": "요약 내용 없음"}'
    
    async def create_master_playlist(self):
        """모든 세그먼트를 하나의 마스터 플레이리스트로 병합"""
        
        s3 = boto3.client(
            's3',
            aws_access_key_id=self.config.s3_access_key,
            aws_secret_access_key=self.config.s3_secret_key,
            region_name=self.config.s3_region
        )
        
        bucket = self.config.s3_bucket
        prefix = self.file_path + "/"
        
        try:
            # 1. S3에서 모든 .ts 파일 목록 가져오기
            response = s3.list_objects_v2(
                Bucket=bucket,
                Prefix=prefix
            )
            
            # segment_1_00000.ts, segment_1_00001.ts, segment_2_00000.ts... 순서대로 정렬
            playlists = sorted([
                obj['Key']
                for obj in response.get('Contents', [])
                if obj['Key'].endswith('.m3u8')
            ])
            
            if not playlists:
                logger.warning("⚠️ No .m3u8 files found for master playlist")
                return None
            
            logger.info(f"📹 Found {len(playlists)} playlist files")
            
            # 2. 마스터 플레이리스트 내용 생성
            master_content = "#EXTM3U\n"
            master_content += "#EXT-X-VERSION:4\n"
            master_content += "#EXT-X-PLAYLIST-TYPE:VOD\n"
            master_content += "#EXT-X-TARGETDURATION:10\n"
            master_content += "#EXT-X-MEDIA-SEQUENCE:0\n"

            total_segments = 0
            
            for j in range(len(playlists)):
                playlist = playlists[j]
                # 파일명만 추출 (같은 폴더 내 상대 경로)
                obj = s3.get_object(Bucket=bucket, Key=playlist)
                content = obj['Body'].read().decode('utf-8')

                lines = content.strip().split('\n')
                i = 0
                while i < len(lines):
                    line = lines[i].strip()
                    if line.startswith("#EXTINF:"):
                        duration_str = line.split(':')[1].split(',')[0]
                        duration = float(duration_str)

                        if i+1 < len(lines):
                            ts_filename = lines[i+1].strip()
                            master_content += f"#EXTINF:{duration:.3f},\n{ts_filename}\n"
                            total_segments += 1

                        i += 2
                    else:
                        i += 1
                
                if j < len(playlists) - 1:
                    master_content += "#EXT-X-DISCONTINUITY\n"
            
            master_content += "#EXT-X-ENDLIST\n"
            
            # 3. S3에 마스터 플레이리스트 업로드
            master_key = f"{prefix}playlist.m3u8"
            s3.put_object(
                Bucket=bucket,
                Key=master_key,
                Body=master_content.encode('utf-8'),
                ContentType='application/x-mpegURL'
            )
            
            logger.info(
                f"✅ Master playlist created: {master_key}\n"
                f"   Total segments: {total_segments}\n"
            )
            
        except Exception as e:
            logger.error(f"❌ Failed to create master playlist: {e}", exc_info=True)

    async def finalize_meeting(self):
        """
        회의 종료 처리 - 모든 참가자가 나간 후 실행
        각 단계는 독립적으로 실행되며, 하나가 실패해도 다음 단계를 계속 진행
        """
        logger.info("🏁 Finalizing meeting...")
        
        # 1. 녹화가 한번이라도 진행되었다면 레포트 더미 생성
        if self.recording_segments:
            await self.send_to_spring_dummy()

        # 2. STT 닫기
        try:
            logger.info("Cleaning up STT streams...")
            async with self._stt_lock:
                identities = list(self.active_stt_streams.keys())

            logger.info(f"   Found {len(identities)} active STT streams to cleanup")

            for identity in identities:
                try:
                    await self._cleanup_stt_stream(identity)
                except Exception as e:
                    logger.error(f"   ❌ Failed to cleanup STT stream for {identity}: {e}")

            logger.info("   ✅ STT streams cleanup completed")
        except Exception as e:
            logger.error(f"   ❌ Error during STT streams cleanup: {e}")

        # 3. 녹화 중지 (진행 중이라면) - 내부에서 버퍼 플러시 수행
        was_recording = self.is_recording
        try:
            logger.info("Stopping recording...")
            await self.stop_recording()
            logger.info("   ✅ Recording stopped")
        except Exception as e:
            logger.error(f"   ❌ Error stopping recording: {e}")
            
        # 3. 남은 버퍼 플러시 (녹화 중이 아니었다면)
        if not was_recording:
            try:
                logger.info("Flushing remaining speech buffers...")
                await self.flush_all_speech_buffers()
                logger.info("   ✅ Remaining buffers flushed")
            except Exception as e:
                logger.error(f"   ❌ Error flushing buffers: {e}")
        else:
            logger.info("Buffers already flushed by stop_recording")

        # 4. 마지막 5분 요약 생성
        try:
            logger.info("Generating final 5-minute summary...")
            await self.generate_5min_summary()
            logger.info("   ✅ Final 5-minute summary generated")
        except Exception as e:
            logger.error(f"   ❌ Error generating 5-minute summary: {e}")

        # 5. DB writer 작업 큐 종료
        try:
            logger.info("Stopping DB Writer worker...")
            if self.db_writer_task:
                # 큐에 남은 작업 처리 대기
                await self.db_write_queue.join()
                # 종료 신호 전송
                await self.db_write_queue.put(None)
                # 워커 종료 대기 (최대 60초)
                try:
                    await asyncio.wait_for(self.db_writer_task, timeout=60)
                    logger.info("   ✅ DB Writer worker stopped gracefully")
                except asyncio.TimeoutError:
                    logger.warning("   ⚠️  DB Writer worker timeout, cancelling...")
                    self.db_writer_task.cancel()
                    try:
                        await self.db_writer_task
                    except asyncio.CancelledError:
                        pass
                    logger.info("   ✅ DB Writer worker cancelled")
            else:
                logger.info("   No DB Writer worker to stop")
        except Exception as e:
            logger.error(f"   ❌ Error stopping DB Writer worker: {e}")

        # 6. 최종 요약 생성
        final_summary = '{"keyword": [],"content": "요약 내용 없음"}'
        try:
            logger.info("Generating final summary from DB...")
            all_summaries = await self.db.get_all_5min_summaries(self.room_id)

            if all_summaries:
                combined_summaries = "\n\n".join([
                    f"{s['summary']}"
                    for s in all_summaries
                ])
                final_summary = await self.summarize_text(combined_summaries, is_final=True)
            else:
                # 5분 요약이 없으면 전체 자막으로 요약
                all_transcripts = await self.db.get_all_transcripts(self.room_id)
                if all_transcripts:
                    transcript_text = "\n".join([
                        f"[{t['speaker_name']}] {t['text']}"
                        for t in all_transcripts
                    ])
                    final_summary = await self.summarize_text(transcript_text, is_final=True)

            logger.info("   ✅ Final summary generated")
            logger.info(f"   Summary: {final_summary}...")
        except Exception as e:
            logger.error(f"   ❌ Error generating final summary: {e}")

        # 7. Spring으로 데이터 전송 (실패해도 계속 진행)
        try:
            logger.info("Sending data to Spring backend...")
            # 녹화 세그먼트가 하나라도 있으면 전송
            if self.recording_segments:
                await self.send_to_spring(final_summary)
                logger.info("   ✅ Data sent to Spring successfully")
            else:
                logger.info("   ⏭️  No recording segments, skipping Spring upload")
        except Exception as e:
            logger.error(f"   ❌ Error sending data to Spring: {e}")

        try:
            logger.info("Generating master playlist...")
            await self.create_master_playlist()
            logger.info("   ✅ Complete generating")
        except Exception as e:
            logger.error(f"   ❌ Error generating master playlist: {e}")

        # 8. 방 나가기 (반드시 실행)
        try:
            logger.info("Disconnecting from room...")
            await self.room.disconnect()
            logger.info("   ✅ Disconnected from room successfully")
        except Exception as e:
            logger.error(f"   ❌ Error disconnecting from room: {e}")

        logger.info("🏁 Meeting finalization complete, starting cleanup...")

        # Completion 이벤트 설정
        self._completion_event.set()

    async def send_to_spring_dummy(self):
        try:
            payload = {
                "roomId": self.room_id,
                "agentSid": self.room.local_participant.sid
            }
            logger.info(f"📤 Sending dummy data to Spring...")

            response = await self.http_client.post(
                url=f"{self.config.spring_base_url}/api/reports",
                json=payload
            )
            if response.status_code == 200:
                self.reportId = response.json()['content']['reportId']
                logger.info("✅ dummy sent to Spring successfully")
            else:
                logger.error(f"❌ Failed to send data: {response.status_code}")
                logger.error(f"   Response: {response.text}")

        except Exception as e:
            logger.error(f"❌ Error sending data to Spring: {e}", exc_info=True)

    
    async def send_to_spring(self, final_summary: str):
        """Spring 백엔드로 최종 데이터 전송"""
        try:
            # 모든 자막 조회
            all_transcripts = await self.db.get_all_transcripts(self.room_id)
            
            # 세그먼트별로 그룹화
            segments_data = []
            for t in all_transcripts:
                segments_data.append({
                    "speaker": t["speaker_name"],
                    "content": t["text"],
                    "startTime": t["start_time"],
                    "endTime": t["end_time"]
                })
            
            # 세그먼트 정보 구성
            total_duration = 0
            for seg in self.recording_segments:
                if seg.end_timestamp:
                    total_duration += int(seg.end_timestamp - seg.start_timestamp)

            # 요청 헤더 작성
            header = {
                'Content-Type': 'application/json',
                "User-Agent": "MeetHub-Agent"
            }
            
            # API 호출
            payload = {
                "roomId": self.room_id,
                "agentSid": self.room.local_participant.sid,
                "reportId": self.reportId,
                "summary": json.loads(final_summary),
                "duration": total_duration,
                "scripts": segments_data
            }
            
            logger.info(f"📤 Sending data to Spring...")

            logger.info(f"   - Total Duration: {total_duration}s")
            logger.info(f"   - Total Transcripts: {len(all_transcripts)}")
            
            response = await self.http_client.put(
                f"{self.config.spring_base_url}/api/reports",
                json=payload
            )
            
            if response.status_code == 200:
                logger.info("✅ Data sent to Spring successfully")
            else:
                logger.error(f"❌ Failed to send data: {response.status_code}")
                logger.error(f"   Response: {response.text}")
                
        except Exception as e:
            logger.error(f"❌ Error sending data to Spring: {e}", exc_info=True)