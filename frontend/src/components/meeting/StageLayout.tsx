import {
  ParticipantTile,
  useTracks,
  useLocalParticipant,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Track, LocalVideoTrack } from 'livekit-client';
import { useMemo, useState, useEffect, useRef, type JSX } from 'react';
import { isLiveVideo } from '../../utils/livekitUtils';
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { useStageLayout } from '../../hooks/meeting/useStageLayout';
import ContextMenu from './ContextMenu';

// 워커 임포트
import WorkerScript from '../../utils/stage-renderer.worker?worker';

export interface StageLayoutProps {
  isHost: boolean;
  isEditMode: boolean;
  onResetLayout: (resetFn: () => void) => void;
  showPreview: boolean;
  onClosePreview?: () => void;
}

const StageLayout = ({
  isHost,
  isEditMode,
  onResetLayout,
  showPreview,
  onClosePreview,
}: StageLayoutProps) => {
  const screenRefs = useTracks([
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]);
  const camRefs = useTracks([
    { source: Track.Source.Camera, withPlaceholder: false },
  ]);
  const { localParticipant } = useLocalParticipant();

  const containerRef = useRef<HTMLDivElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 미리보기용 Video
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  const publishedTrackRef = useRef<LocalVideoTrack | null>(null);
  const canvasStreamRef = useRef<MediaStream | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const videoElementsRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const intervalRef = useRef<number | null>(null);
  const isWorkerInitialized = useRef(false); // 워커 중복 초기화 방지

  const [containerWidth, setContainerWidth] = useState(1200);
  const [rowHeight, setRowHeight] = useState(60);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    itemId: string;
  } | null>(null);

  const screenRef = useMemo(() => screenRefs.find(isLiveVideo), [screenRefs]);
  const camReal = useMemo(() => {
    if (isHost) {
      return camRefs
        .filter(isLiveVideo)
        .filter((ref) => ref.publication?.trackName !== 'host_composite_track')
        .slice(0, 2);
    }
    return camRefs.filter(isLiveVideo).slice(0, 2);
  }, [camRefs, isHost]);
  const cam1 = camReal[0];
  const cam2 = camReal[1];

  const activeItems = useMemo(() => {
    const items = [];
    if (screenRef) items.push('share');
    if (cam1) items.push('cam1');
    if (cam2) items.push('cam2');
    return items;
  }, [screenRef, cam1, cam2]);

  const {
    filteredLayout,
    onResize,
    onDragStop,
    onResizeStop,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    resetLayout,
  } = useStageLayout(
    activeItems,
    isHost,
    isEditMode,
    gridContainerRef.current?.offsetHeight || 0,
    rowHeight
  );

  const allCameraTracks = useTracks([
    { source: Track.Source.Unknown, withPlaceholder: false },
  ]);

  const hostCompositeTrack = useMemo(() => {
    if (isHost) return null;
    return allCameraTracks.find(
      (ref) =>
        ref.publication?.trackName === 'host_composite_track' &&
        ref.publication.kind === Track.Kind.Video &&
        ref.participant?.identity !== localParticipant?.identity
    );
  }, [allCameraTracks, isHost, localParticipant]);

  const componentMap = useMemo(() => {
    const map: Record<string, JSX.Element> = {};
    const handleMenuClick = (e: React.MouseEvent, itemId: string) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setContextMenu({ x: rect.left, y: rect.bottom + 4, itemId });
    };
    const handleMenuMouseDown = (e: React.MouseEvent) => e.stopPropagation();

    if (screenRef) {
      map['share'] = (
        <div
          key='share'
          className={`relative h-full w-full overflow-hidden rounded-lg border-2 bg-black/10 transition-all ${isEditMode && isHost ? 'border-blue-400/50 hover:border-blue-400' : 'border-transparent'}`}
        >
          <ParticipantTile
            trackRef={screenRef}
            className='pointer-events-none h-full w-full object-contain'
          />
          {isEditMode && isHost && (
            <button
              onMouseDown={handleMenuMouseDown}
              onClick={(e) => handleMenuClick(e, 'share')}
              className='pointer-events-auto absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-md bg-black/80 text-white hover:scale-110 hover:bg-black'
            >
              <svg className='h-5 w-5' fill='currentColor' viewBox='0 0 16 16'>
                <circle cx='8' cy='3' r='1.5' />
                <circle cx='8' cy='8' r='1.5' />
                <circle cx='8' cy='13' r='1.5' />
              </svg>
            </button>
          )}
        </div>
      );
    }
    if (cam1) {
      map['cam1'] = (
        <div
          key='cam1'
          className={`relative h-full w-full overflow-hidden rounded-lg border-2 bg-black/10 transition-all ${isEditMode && isHost ? 'border-blue-400/50 hover:border-blue-400' : 'border-transparent'}`}
        >
          <ParticipantTile
            trackRef={cam1}
            className='pointer-events-none h-full w-full object-cover'
          />
          {isEditMode && isHost && (
            <button
              onMouseDown={handleMenuMouseDown}
              onClick={(e) => handleMenuClick(e, 'cam1')}
              className='pointer-events-auto absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-md bg-black/80 text-white hover:scale-110 hover:bg-black'
            >
              <svg className='h-5 w-5' fill='currentColor' viewBox='0 0 16 16'>
                <circle cx='8' cy='3' r='1.5' />
                <circle cx='8' cy='8' r='1.5' />
                <circle cx='8' cy='13' r='1.5' />
              </svg>
            </button>
          )}
        </div>
      );
    }
    if (cam2) {
      map['cam2'] = (
        <div
          key='cam2'
          className={`relative h-full w-full overflow-hidden rounded-lg border-2 bg-black/10 transition-all ${isEditMode && isHost ? 'border-blue-400/50 hover:border-blue-400' : 'border-transparent'}`}
        >
          <ParticipantTile
            trackRef={cam2}
            className='pointer-events-none h-full w-full object-cover'
          />
          {isEditMode && isHost && (
            <button
              onMouseDown={handleMenuMouseDown}
              onClick={(e) => handleMenuClick(e, 'cam2')}
              className='pointer-events-auto absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-md bg-black/80 text-white hover:scale-110 hover:bg-black'
            >
              <svg className='h-5 w-5' fill='currentColor' viewBox='0 0 16 16'>
                <circle cx='8' cy='3' r='1.5' />
                <circle cx='8' cy='8' r='1.5' />
                <circle cx='8' cy='13' r='1.5' />
              </svg>
            </button>
          )}
        </div>
      );
    }
    return map;
  }, [screenRef, cam1, cam2, isEditMode, isHost]);

  const orderedChildren = useMemo(() => {
    return filteredLayout.map((item) => componentMap[item.i]).filter(Boolean);
  }, [filteredLayout, componentMap]);

  useEffect(() => {
    onResetLayout(resetLayout);
  }, [resetLayout, onResetLayout]);

  // 1. 워커 초기화
  useEffect(() => {
    if (!isHost || !canvasRef.current) return;
    if (workerRef.current || isWorkerInitialized.current) return;

    const canvas = canvasRef.current;

    try {
      // OffscreenCanvas 제어권 이전 (한 번만 실행되어야 함)
      const offscreen = canvas.transferControlToOffscreen();
      const worker = new WorkerScript();
      workerRef.current = worker;
      isWorkerInitialized.current = true;

      worker.postMessage({ type: 'INIT', canvas: offscreen }, [offscreen]);

      if (gridContainerRef.current) {
        const w = gridContainerRef.current.offsetWidth - 16;
        const h = gridContainerRef.current.offsetHeight - 16;
        worker.postMessage({ type: 'RESIZE', width: w, height: h });
      }
    } catch (e) {
      console.error('Worker Init Error (Already transferred?):', e);
    }

    return () => {
      // 컴포넌트 언마운트 시 워커 종료
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
        isWorkerInitialized.current = false;
      }
      // 생성된 비디오 엘리먼트 정리
      videoElementsRef.current.forEach((video) => {
        video.pause();
        video.srcObject = null;
      });
      videoElementsRef.current.clear();
    };
  }, [isHost]);

  // 2. 리사이즈 처리
  useEffect(() => {
    if (!containerRef.current) return;
    const updateDimensions = () => {
      if (containerRef.current && gridContainerRef.current) {
        const gridWidth = gridContainerRef.current.offsetWidth - 16;
        const gridHeight = gridContainerRef.current.offsetHeight - 16;
        const calculatedRowHeight = Math.floor(gridHeight / 10);
        setContainerWidth(gridWidth);
        setRowHeight(calculatedRowHeight);
        if (workerRef.current) {
          workerRef.current.postMessage({
            type: 'RESIZE',
            width: gridWidth,
            height: gridHeight,
          });
        }
      }
    };
    updateDimensions();
    const resizeObserver = new ResizeObserver(updateDimensions);
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // 3. 렌더링 루프 (Promise.all 병렬 처리 적용)
  useEffect(() => {
    if (!isHost || !workerRef.current) return;

    const loop = async () => {
      if (!workerRef.current) return;

      const canvasWidth = containerWidth;

      // [최적화] 순차 처리가 아닌 병렬 처리로 모든 비트맵 생성
      const promises = filteredLayout.map(async (item) => {
        let trackRef;
        if (item.i === 'share') trackRef = screenRef;
        else if (item.i === 'cam1') trackRef = cam1;
        else if (item.i === 'cam2') trackRef = cam2;

        if (!trackRef?.publication?.track) {
          // [추가] 트랙이 없으면 해당 ID의 비디오 엘리먼트 정리 시도
          if (videoElementsRef.current.has(item.i)) {
            const video = videoElementsRef.current.get(item.i)!;
            video.pause();
            video.srcObject = null;
            videoElementsRef.current.delete(item.i);
          }
          return null;
        }

        const track = trackRef.publication.track;
        let videoElement = videoElementsRef.current.get(item.i);

        // [수정] 트랙이 바뀌었는지 확인 (재활성화 시 새로운 트랙 객체일 수 있음)
        if (videoElement) {
          // 현재 videoElement에 연결된 LiveKit 트랙과 trackRef의 트랙이 다른지 확인
          const currentTrack = (
            videoElement.srcObject as MediaStream
          )?.getVideoTracks()[0];
          if (currentTrack && currentTrack.id !== track.mediaStreamTrack.id) {
            // 트랙이 변경되었으므로 기존 엘리먼트 정리
            videoElement.pause();
            videoElement.srcObject = null;
            videoElementsRef.current.delete(item.i);
            videoElement = undefined; // 아래에서 새로 생성하도록 유도
          }
        }

        // 비디오 엘리먼트가 없으면 생성 (DOM에 붙이지 않고 메모리상에서만 존재)
        if (!videoElement) {
          // [기존 코드] 생성 로직
          videoElement = track.attach() as HTMLVideoElement;
          // 자동 재생 정책 우회 설정
          videoElement.muted = true;
          videoElement.playsInline = true;
          videoElement.autoplay = true;
          // videoElement.play().catch(() => {}); // .play() 호출은 attach() 내부에서 처리될 수도 있으나, 명시적으로 유지
          videoElement.play().catch((e) => {
            if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') {
              console.warn(`Video Play Error for ${item.i}:`, e);
            }
          });
          videoElementsRef.current.set(item.i, videoElement);
        }

        // 비디오 엘리먼트가 없으면 생성 (DOM에 붙이지 않고 메모리상에서만 존재)
        if (!videoElement) {
          videoElement = track.attach() as HTMLVideoElement;
          // 자동 재생 정책 우회 설정
          videoElement.muted = true;
          videoElement.playsInline = true;
          videoElement.autoplay = true;
          videoElement.play().catch(() => {});
          videoElementsRef.current.set(item.i, videoElement);
        }

        // 비디오가 준비되었을 때만 처리
        if (
          videoElement instanceof HTMLVideoElement &&
          videoElement.readyState >= 2 &&
          !videoElement.ended
        ) {
          try {
            // createImageBitmap은 메인 스레드에서 실행되지만 빠름
            const bitmap = await createImageBitmap(videoElement);
            const gridX = (item.x / 20) * canvasWidth;
            const gridY = item.y * rowHeight;
            const gridW = (item.w / 20) * canvasWidth;
            const gridH = item.h * rowHeight;

            return {
              id: item.i,
              bitmap,
              x: gridX,
              y: gridY,
              w: gridW,
              h: gridH,
              isShare: item.i === 'share',
            };
          } catch (e) {
            return null;
          }
        }
        return null;
      });

      const results = await Promise.all(promises);
      const drawItems = results.filter(
        (item): item is NonNullable<typeof item> => item !== null
      );

      if (drawItems.length > 0) {
        const transferList = drawItems.map((item) => item.bitmap);
        workerRef.current.postMessage(
          { type: 'DRAW', items: drawItems },
          transferList
        );
      } else {
        workerRef.current.postMessage({ type: 'DRAW', items: [] });
      }
    };

    const FRAME_RATE_MS = 1000 / 30;
    intervalRef.current = window.setInterval(loop, FRAME_RATE_MS);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [
    isHost,
    filteredLayout,
    screenRef,
    cam1,
    cam2,
    rowHeight,
    containerWidth,
  ]);

  // 4. 스트림 생성 및 발행, 미리보기 연동
  useEffect(() => {
    if (!isHost || !canvasRef.current || !localParticipant) return;

    const publishCompositeTrack = async () => {
      try {
        if (publishedTrackRef.current) {
          await localParticipant.unpublishTrack(publishedTrackRef.current);
          publishedTrackRef.current.stop();
          publishedTrackRef.current = null;
        }

        const canvas = canvasRef.current!;
        // captureStream은 OffscreenCanvas로 제어권이 넘어가도 작동함
        const stream = canvas.captureStream(30);
        canvasStreamRef.current = stream;

        const videoTrack = stream.getVideoTracks()[0];
        if (!videoTrack) return;

        const localTrack = new LocalVideoTrack(videoTrack);
        await localParticipant.publishTrack(localTrack, {
          name: 'host_composite_track',
          source: Track.Source.Unknown,
        });

        publishedTrackRef.current = localTrack;
      } catch (error) {
        console.error('통합 트랙 발행 실패:', error);
      }
    };

    const timer = setTimeout(() => {
      publishCompositeTrack();
    }, 1000);

    return () => {
      clearTimeout(timer);
      if (publishedTrackRef.current && localParticipant) {
        localParticipant
          .unpublishTrack(publishedTrackRef.current)
          .catch(console.error);
        publishedTrackRef.current.stop();
        publishedTrackRef.current = null;
        canvasStreamRef.current = null;
      }
    };
  }, [isHost, localParticipant]);

  // 5. 오디오 Keep-Alive 활성화 (탭 스로틀링 방지)
  useEffect(() => {
    if (!isHost) return;

    let ctx: AudioContext | null = null;
    let gainNode: GainNode | null = null;
    let intervalId: number | null = null;

    const initAudioKeepAlive = async () => {
      try {
        const AudioContext =
          window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) throw new Error('AudioContext not supported');

        ctx = new AudioContext();
        gainNode = ctx.createGain();

        // 거의 들리지 않지만 0은 아닌 값
        gainNode.gain.value = 0.001;
        gainNode.connect(ctx.destination);

        // 사용자 인터랙션 후 resume (자동 재생 정책 우회)
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }

        // 20초마다 짧은 톤 재생 (Chrome의 30초 임계값보다 짧게)
        const playShortTone = () => {
          if (!ctx || !gainNode) return;

          // 매우 짧은 버퍼 생성 (0.05초)
          const buffer = ctx.createBuffer(
            1,
            ctx.sampleRate * 0.05,
            ctx.sampleRate
          );
          const data = buffer.getChannelData(0);

          // 20Hz 사인파 (거의 안 들림)
          for (let i = 0; i < data.length; i++) {
            data[i] = Math.sin((2 * Math.PI * 20 * i) / ctx.sampleRate);
          }

          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(gainNode!);
          source.start();
        };

        // 즉시 한 번 재생
        playShortTone();

        // 20초마다 반복
        intervalId = window.setInterval(playShortTone, 5000);
      } catch (e) {
        console.warn('Audio Keep-Alive setup failed:', e);
      }
    };

    // 사용자 제스처 후 초기화 (자동 재생 정책 준수)
    const handleUserGesture = () => {
      initAudioKeepAlive();
      document.removeEventListener('click', handleUserGesture);
      document.removeEventListener('keydown', handleUserGesture);
    };

    // 즉시 시도하되, 실패하면 사용자 제스처 대기
    initAudioKeepAlive().catch(() => {
      // console.log('AudioContext 사용자 제스처 대기 중...');
      document.addEventListener('click', handleUserGesture);
      document.addEventListener('keydown', handleUserGesture);
    });

    return () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
      if (ctx) {
        ctx.close();
      }
    };
  }, [isHost]);

  // 미리보기 팝업이 뜰 때, 스트림을 Video 태그에 연결
  useEffect(() => {
    if (showPreview && previewVideoRef.current && canvasStreamRef.current) {
      previewVideoRef.current.srcObject = canvasStreamRef.current;
      previewVideoRef.current
        .play()
        .catch((e) => console.log('Preview play error', e));
    }
  }, [showPreview]);

  // --- 렌더링 ---

  if (!isHost && hostCompositeTrack) {
    return (
      <div ref={containerRef} className='relative h-full w-full bg-gray-900'>
        <video
          ref={(videoEl) => {
            if (videoEl && hostCompositeTrack.publication?.track) {
              hostCompositeTrack.publication.track.attach(videoEl);
            }
          }}
          autoPlay
          playsInline
          muted={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            background: '#1f2937',
          }}
        />
      </div>
    );
  }

  if (!isHost && !hostCompositeTrack) {
    return (
      <div
        ref={containerRef}
        className='relative flex h-full w-full items-center justify-center'
      >
        <div className='text-center'>
          <p className='text-lg text-gray-400'>호스트 화면을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className='relative h-full w-full'>
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onBringToFront={() => bringToFront(contextMenu.itemId)}
          onSendToBack={() => sendToBack(contextMenu.itemId)}
          onBringForward={() => bringForward(contextMenu.itemId)}
          onSendBackward={() => sendBackward(contextMenu.itemId)}
        />
      )}

      <div ref={gridContainerRef} className='h-full w-full p-2'>
        <GridLayout
          style={{ height: '100%' }}
          layout={filteredLayout}
          cols={20}
          rowHeight={rowHeight}
          width={containerWidth}
          containerPadding={[0, 0]}
          margin={[0, 0]}
          onDragStop={onDragStop}
          onResizeStop={onResizeStop}
          onResize={onResize}
          isBounded={true}
          isDraggable={isEditMode && isHost}
          isResizable={isEditMode && isHost}
          allowOverlap={true}
          compactType={null}
          preventCollision={false}
          resizeHandles={['se', 'sw', 'ne', 'nw']}
        >
          {orderedChildren}
        </GridLayout>
      </div>

      {/* 숨겨진 원본 캔버스 */}
      <canvas
        ref={canvasRef}
        className='pointer-events-none'
        style={{
          position: 'fixed',
          left: '-9999px',
          top: '0',
          opacity: 0,
          visibility: 'hidden',
        }}
      />

      {/* 미리보기 모달 */}
      {isHost && showPreview && (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm'
          onClick={onClosePreview}
        >
          <div
            className='relative w-[90%] max-w-6xl rounded-xl bg-gray-800 p-6 shadow-2xl'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='mb-4 flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <div className='flex h-3 w-3 animate-pulse items-center justify-center rounded-full bg-red-500'>
                  <div className='h-2 w-2 rounded-full bg-red-300'></div>
                </div>
                <h3 className='text-xl font-semibold text-white'>
                  송출 화면 미리보기
                </h3>
              </div>
              <button
                onClick={onClosePreview}
                className='rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-700 hover:text-white'
              >
                <svg
                  className='h-6 w-6'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M6 18L18 6M6 6l12 12'
                  />
                </svg>
              </button>
            </div>

            <div className='relative flex items-center justify-center overflow-hidden rounded-lg bg-gray-900'>
              <video
                ref={previewVideoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: '70vh',
                  objectFit: 'contain',
                  backgroundColor: '#1f2937',
                }}
              />
            </div>

            <div className='mt-4 flex items-center justify-between'>
              <p className='text-sm text-gray-400'>
                이 화면이 참가자와 녹화본에 표시됩니다 (실제 송출 스트림)
              </p>
              <div className='text-sm text-gray-500'>
                {containerWidth} × {containerWidth * 0.6} (Est.)
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .react-grid-item { transition: none; }
        .react-grid-item.react-grid-placeholder { background: rgba(59, 130, 246, 0.3); border: 2px dashed rgba(59, 130, 246, 0.8); border-radius: 0.5rem; }
        .react-grid-item > .react-resizable-handle { opacity: ${isEditMode ? 1 : 0}; pointer-events: ${isEditMode ? 'auto' : 'none'}; width: 24px !important; height: 24px !important; border-radius: 4px; }
        .react-grid-item.resizing { opacity: 0.9; }  
        .react-grid-item > .react-resizable-handle::after { width: 12px !important; height: 12px !important; border-right: 3px solid rgba(59, 130, 246, 0.9) !important; border-bottom: 3px solid rgba(59, 130, 246, 0.9) !important; right: 4px !important; bottom: 4px !important; }
      `}</style>
    </div>
  );
};

export default StageLayout;
