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
        self.host_id = host_id
        self.room = room
        self.config = config
        self.remaining = 0
        self.finalized = False
        self.file_path = file_path
        
        # Lock 추가
        self._recording_lock = asyncio.Lock()
        self._finalize_lock = asyncio.Lock()
        self._time_lock = asyncio.Lock()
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
            interim_results=True,   # 임시 결과 활성화
        )
        
        # HTTP 클라이언트
        self.http_client = httpx.AsyncClient(timeout=30.0)
        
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
        self.last_summary_time: Optional[float] = None
        self.summary_task: Optional[asyncio.Task] = None
        
        # STT 스트림 관리
        self.active_stt_streams: Dict[str, asyncio.Task] = {}
        self.stt_stream_objects: Dict[str, Any] = {}
        self.start_stt_streams: Dict[str, float] = {}

        self.non_recording_duration: float = 0
        self.non_recording_time: float = time.time()

        self.agent_start_time: float = time.time()
        
        logger.info(f"✅ MeetingAgent initialized - Room: {room_id}, Host: {host_id}")
    
    async def initialize(self):
        """초기화"""
        await self.db.connect()
        self.setup_event_listeners()
        logger.info("✅ MeetingAgent ready")
    
    async def cleanup(self):
        """정리"""
        # 모든 STT 스트림 종료
        async with self._stt_lock:
            identities = list(self.active_stt_streams.keys())
        
        for identity in identities:
            await self._cleanup_stt_stream(identity)
        
        await self.db.close()
        await self.http_client.aclose()
        os.remove(f"./meeting_{self.room_id}.db")
        os.remove(f"./meeting_{self.room_id}.db-shm")
        os.remove(f"./meeting_{self.room_id}.db-wal")
        logger.info("✅ MeetingAgent cleaned up")
    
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
        
        @self.room.on("track_subscribed")
        def on_track_subscribed(
            track: rtc.Track,
            publication: rtc.TrackPublication,
            participant: rtc.RemoteParticipant
        ):
            """오디오 트랙 구독 시 STT 시작"""
            if track.kind == rtc.TrackKind.KIND_AUDIO:
                logger.info(f"🎤 Audio track subscribed: {participant.identity}")
                asyncio.create_task(self._start_stt_stream(track, participant))
        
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
                self.process_audio_track(track, participant)
            )
            self.start_stt_streams[participant.identity] = time.time() - self.agent_start_time
            self.active_stt_streams[participant.identity] = task

    async def _cleanup_stt_stream(self, identity: str):
        """STT 스트림 정리 (lock 보호)"""
        async with self._stt_lock:
            task = self.active_stt_streams.pop(identity, None)
            stt_stream = self.stt_stream_objects.pop(identity, None)
            self.start_stt_streams.pop(identity, None)
        
        # Lock 밖에서 정리 (블로킹 방지)
        try:
            # 1. Task 취소 및 완료 대기
            if task:
                if not task.done():
                    task.cancel()
                try:
                    await asyncio.wait_for(task, timeout=2.0)
                except (asyncio.CancelledError, asyncio.TimeoutError):
                    pass
                except Exception as e:
                    logger.debug(f"Task cleanup error: {e}")
            
            # 2. STT 스트림 닫기
            if stt_stream:
                await stt_stream.aclose()
        
        except Exception as e:
            logger.debug(f"Cleanup error for {identity}: {e}")

    async def _handle_start_recording_command(self, segment_number: int, file_path: str):
        """녹화 시작 명령 처리 (시간 계산 lock 보호)"""
        async with self._time_lock:
            self.non_recording_duration += time.time() - self.non_recording_time
        await self.start_recording(segment_number, file_path)

    async def _handle_stop_recording_command(self):
        """녹화 중지 명령 처리 (시간 계산 lock 보호)"""
        await self.stop_recording()
        async with self._time_lock:
            self.non_recording_time = time.time()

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
                    
                    # 비녹화 시간 읽기
                    async with self._time_lock:
                        non_recording_duration = self.non_recording_duration
                    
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
                            await self.update_speech_buffer(
                                speaker_id=participant.identity,
                                speaker_name=participant.name or participant.identity,
                                text=alternative.text,
                                start_time=alternative.start_time + stt_start_time - non_recording_duration,
                                end_time=alternative.end_time + stt_start_time - non_recording_duration,
                                is_final=False
                            )
                    
                    # 2. FINAL TRANSCRIPT - 문장 확정 및 버퍼에 추가
                    elif event.type == agents.stt.SpeechEventType.FINAL_TRANSCRIPT:
                        await self.send_realtime_caption({
                            "speaker_id": participant.identity,
                            "speaker_name": participant.name or participant.identity,
                            "text": alternative.text,
                            "is_final": True,
                            "timestamp": self.get_recording_timestamp(time.time()) if self.is_recording else None,
                            "is_recording": self.is_recording
                        })
                        
                        # 버퍼에 문장 확정 (녹화 중일 때만)
                        if self.is_recording:
                            await self.update_speech_buffer(
                                speaker_id=participant.identity,
                                speaker_name=participant.name or participant.identity,
                                text=alternative.text,
                                start_time=alternative.start_time + stt_start_time - non_recording_duration,
                                end_time=alternative.end_time + stt_start_time - non_recording_duration,
                                is_final=True
                            )
                            
        except asyncio.CancelledError:
            logger.info(f"🛑 STT cancelled for {participant.identity}")
        except Exception as e:
            logger.error(f"❌ STT error for {participant.identity}: {e}")
        finally:
            if push_task and not push_task.done():
                push_task.cancel()
            
            if push_task:
                try:
                    await push_task
                except (asyncio.CancelledError, RuntimeError, Exception) as e:
                    logger.debug(f"Push task cleanup: {type(e).__name__}")
            
            # 2. stt_stream 정리
            if stt_stream:
                try:
                    await stt_stream.aclose()
                except Exception as e:
                    logger.debug(f"STT stream close error: {e}")
            
            # 3. 딕셔너리 정리
            async with self._stt_lock:
                self.stt_stream_objects.pop(participant.identity, None)
    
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
        """내부용 - lock 없이 버퍼 플러시 (update_speech_buffer에서 호출)"""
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
        
        # DB 저장
        await self.db.add_transcript(
            room_id=self.room_id,
            speaker_id=buffer.speaker_id,
            speaker_name=buffer.speaker_name,
            text=merged_text,
            start_time=start_time,
            end_time=end_time,
            recording_timestamp=recording_timestamp,
            segment_number=segment_number
        )
        
        logger.info(
            f"💾 Flushed buffer [{buffer.speaker_name}]: "
            f"{len(buffer.sentences)} sentences, {end_time - start_time:.2f}s\n"
            f"   Text: {merged_text[:100]}..."
        )
        
        # 버퍼 비우기
        buffer.clear()
        
        # 5분 단위 요약 체크
        asyncio.create_task(self.check_and_summarize())
    
    async def flush_speech_buffer(self, speaker_id: str):
        """특정 화자의 버퍼를 DB에 저장"""
        speaker_lock = await self._get_speaker_lock(speaker_id)
        async with speaker_lock:
            await self._flush_speech_buffer_internal(speaker_id)
    
    async def flush_all_speech_buffers(self):
        """모든 화자의 버퍼 플러시"""
        async with self._speaker_locks_lock:
            speaker_ids = list(self.speech_buffers.keys())
    
        # 각 화자를 순차적으로 플러시 (동시에 플러시하면 DB 부하)
        for speaker_id in speaker_ids:
            await self.flush_speech_buffer(speaker_id)
    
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
        """녹화 시작"""
        async with self._recording_lock:
            if self.is_recording:
                logger.warning("⚠️ Already recording")
                return
            
            # 1. Egress Output 설정 (S3, GCS, 또는 파일 시스템)
            output_config = egress_protocol.S3Upload(
                access_key=self.config.s3_access_key,
                secret=self.config.s3_secret_key,
                region=self.config.s3_region,
                bucket=self.config.s3_bucket
            )

            file_output = egress_protocol.SegmentedFileOutput(
                s3=output_config,
                filename_prefix=file_path + f"/segment_{segment_number:04d}",
                playlist_name=f"playlist_{segment_number}.m3u8",
                segment_duration=10
            )

            # 2. Room Composite Egress 요청 객체 생성 (방 전체 녹화)
            egress_request = egress_protocol.RoomCompositeEgressRequest(
                room_name=self.room_id,
                video_only=False,
                audio_only=False,
                preset=egress_protocol.EncodingOptionsPreset.H264_720P_30,
                segment_outputs=[file_output]
            )

            egress_response: Optional[api.EgressInfo] = None
            
            try:
                # 3. Egress 시작 요청 (녹화 시작 API 호출)
                logger.info(f"📤 Calling LiveKit API to start Egress for room {self.room_id}...")
                egress_response = await self.lkapi.egress.start_room_composite_egress(egress_request)
                # Egress ID 업데이트 (실제 녹화 ID)
                egress_id = egress_response.egress_id
                
                logger.info(f"✅ LiveKit Egress started. ID: {egress_id}")

            except api.APIException as e:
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
        
        # lock 밖에서 실행
        async with self._time_lock:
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

                # 2. LiveKit Egress 중지 API 호출
                if egress_to_stop:
                    try:
                        logger.info(f"📤 Calling LiveKit API to stop Egress ID: {egress_to_stop}")
                        # 중지 요청. LiveKit Webhook을 통해 최종 파일 경로를 받아야 합니다.
                        request = egress_protocol.StopEgressRequest(egress_id=egress_to_stop)
                        await self.lkapi.egress.stop_egress(request)
                        logger.info(f"✅ LiveKit Egress ID {egress_to_stop} stop command sent.")
                    except api.APIException as e:
                        logger.error(f"❌ Failed to stop LiveKit Egress ID {egress_to_stop}: {e}")

                self.current_segment.end_timestamp = time.time()
                duration = self.current_segment.end_timestamp - self.current_segment.start_timestamp
                logger.info(
                    f"⏹️ Recording stopped - Segment #{self.current_segment.segment_number}, "
                    f"Duration: {duration:.2f}s, EgressID: {self.current_segment.egress_id}"
                )
            
            asyncio.create_task(self.generate_5min_summary())
            self.is_recording = False
            self.current_segment = None
    
    async def check_and_summarize(self):
        """5분 경과 체크 및 요약 생성"""
        async with self._summary_lock:
            if not self.is_recording or not self.last_summary_time:
                return
            
            async with self._time_lock:
                current_time = time.time() - self.agent_start_time - self.non_recording_duration
                elapsed = current_time - self.last_summary_time
            
            if elapsed >= self.config.summary_interval:
                logger.info("⏰ 5 minutes elapsed, generating summary...")
                asyncio.create_task(self.generate_5min_summary())
    
    async def generate_5min_summary(self):
        """5분 단위 요약 생성"""
        async with self._summary_lock:
            if not self.last_summary_time:
                return
            
            # 지난 5분간의 자막 조회
            transcripts = await self.db.get_transcripts_since(
                room_id=self.room_id,
                since_time=self.last_summary_time
            )
            if (not transcripts or len(transcripts) < 3):
                logger.info("No transcripts to summarize")
                return
            
            # 자막 텍스트 생성
            transcript_text = "\n".join([
                f"[{t['speaker_name']}] {t['text']}"
                for t in transcripts
            ])
            
            # 요약 생성
            summary = await self.summarize_text(transcript_text, is_final=False)
            
            async with self._time_lock:
                current_time = time.time() - self.agent_start_time - self.non_recording_duration
            
            await self.db.add_5min_summary(
                room_id=self.room_id,
                summary=summary
            )
            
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
        system_prompt = """당신은 회의 내용을 요약하는 전문가입니다."""
        
        if is_final:
            user_prompt = f"""다음 회의 내용을 종합적으로 요약하고, 주요 키워드를 5가지 이하로 추출하여 주세요.
    요약 내용에는 주요 안건, 결정사항, 액션 아이템을 포함해주세요.
    출력 형식은 출력 예시의 형태대로 json 형식으로 주세요.

    회의 내용:
    {text}

    출력 예시:
    {{
        "keyword": ["키워드 1", "키워드 2", ... ],
        "content": "요약 내용"
    }}

    최종 요약:"""
        else:
            user_prompt = f"""다음은 회의의 일부 내용입니다. 지난 5분간의 핵심 내용을 간결하게 요약해주세요.

    회의 내용:
    {text}

    요약:"""
        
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

            logger.info(f'Response : {response.json()["choices"][0]["message"]["content"].strip()}')
                
            return response.json()["choices"][0]["message"]["content"].strip()
            
        except Exception as e:
            logger.error(f"❌ Error generating summary: {e}")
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
            ts_files = sorted([
                obj['Key']
                for obj in response.get('Contents', [])
                if obj['Key'].endswith('.ts')
            ])
            
            if not ts_files:
                logger.warning("⚠️ No .ts files found for master playlist")
                return None
            
            logger.info(f"📹 Found {len(ts_files)} segment files")
            
            # 2. 세그먼트 duration (녹화 시작 시 설정한 값)
            segment_duration = 10.0
            
            # 3. 마스터 플레이리스트 내용 생성
            master_content = "#EXTM3U\n"
            master_content += "#EXT-X-VERSION:3\n"
            master_content += f"#EXT-X-TARGETDURATION:{int(segment_duration)}\n"
            master_content += "#EXT-X-MEDIA-SEQUENCE:0\n"
            
            for ts_file in ts_files:
                # 파일명만 추출 (같은 폴더 내 상대 경로)
                filename = ts_file.split('/')[-1]
                master_content += f"#EXTINF:{segment_duration:.3f},\n"
                master_content += f"{filename}\n"
            
            master_content += "#EXT-X-ENDLIST\n"
            
            # 4. S3에 마스터 플레이리스트 업로드
            master_key = f"{prefix}playlist.m3u8"
            s3.put_object(
                Bucket=bucket,
                Key=master_key,
                Body=master_content.encode('utf-8'),
                ContentType='application/x-mpegURL'
            )
            
            total_duration = len(ts_files) * segment_duration
            
            logger.info(
                f"✅ Master playlist created: {master_key}\n"
                f"   Total segments: {len(ts_files)}\n"
                f"   Total duration: ~{total_duration:.1f}s"
            )
            
        except Exception as e:
            logger.error(f"❌ Failed to create master playlist: {e}", exc_info=True)
    
    async def finalize_meeting(self):
        """회의 종료 처리"""
        logger.info("🏁 Finalizing meeting...")

        await self.stop_recording()

        # 마스터 플레이리스트 생성
        await self.create_master_playlist()
        
        # 모든 버퍼 플러시
        await self.flush_all_speech_buffers()

        await self.generate_5min_summary()
        
        # 1. 최종 요약 생성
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
            else:
                final_summary = '{"keyword": [],"content": "요약 내용 없음"}'
        
        logger.info("✅ Final summary generated")
        logger.info(f"Final Summary : {final_summary}")
        
        # 2. Spring으로 데이터 전송
        await self.send_to_spring(final_summary)
        ## todo: 회의에서 스스로 나가기
        logger.info("✅ Meeting finalized successfully")
        self._completion_event.set()
    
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
            
            # API 호출
            payload = {
                "roomId": self.room_id,
                "agentDispatchId": self.room.local_participant.sid,
                "summary": json.loads(final_summary),
                "duration": total_duration,
                "scripts": segments_data
            }
            
            logger.info(f"📤 Sending data to Spring...")
            logger.info(f"   - Total Duration: {total_duration}s")
            logger.info(f"   - Total Transcripts: {len(all_transcripts)}")
            
            response = await self.http_client.post(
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