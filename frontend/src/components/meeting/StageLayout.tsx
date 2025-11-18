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
  // ===== 모든 hooks를 최상단에 배치 =====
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
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const publishedTrackRef = useRef<LocalVideoTrack | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const videoElementsRef = useRef<Map<string, HTMLVideoElement>>(new Map());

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
    onDragStop,
    onResizeStop,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    resetLayout,
  } = useStageLayout(activeItems, isHost, isEditMode);

  // 일반 사용자: 호스트 통합 트랙 구독
  const allCameraTracks = useTracks([
    {
      source: Track.Source.Unknown,
      withPlaceholder: false,
    },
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
      setContextMenu({
        x: rect.left,
        y: rect.bottom + 4,
        itemId,
      });
    };

    const handleMenuMouseDown = (e: React.MouseEvent) => {
      e.stopPropagation();
    };

    if (screenRef) {
      map['share'] = (
        <div
          key='share'
          className={`relative h-full w-full overflow-hidden rounded-lg border-2 bg-black/10 transition-all ${
            isEditMode && isHost
              ? 'border-blue-400/50 hover:border-blue-400'
              : 'border-transparent'
          }`}
        >
          <ParticipantTile
            trackRef={screenRef}
            className='pointer-events-none h-full w-full object-contain'
          />
          {isEditMode && isHost && (
            <button
              onMouseDown={handleMenuMouseDown}
              onClick={(e) => handleMenuClick(e, 'share')}
              className='pointer-events-auto absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-md bg-black/80 text-white transition-all hover:scale-110 hover:bg-black'
              title='레이어 순서 변경'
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
          className={`relative h-full w-full overflow-hidden rounded-lg border-2 bg-black/10 transition-all ${
            isEditMode && isHost
              ? 'border-blue-400/50 hover:border-blue-400'
              : 'border-transparent'
          }`}
        >
          <ParticipantTile
            trackRef={cam1}
            className='pointer-events-none h-full w-full object-cover'
          />
          {isEditMode && isHost && (
            <button
              onMouseDown={handleMenuMouseDown}
              onClick={(e) => handleMenuClick(e, 'cam1')}
              className='pointer-events-auto absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-md bg-black/80 text-white transition-all hover:scale-110 hover:bg-black'
              title='레이어 순서 변경'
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
          className={`relative h-full w-full overflow-hidden rounded-lg border-2 bg-black/10 transition-all ${
            isEditMode && isHost
              ? 'border-blue-400/50 hover:border-blue-400'
              : 'border-transparent'
          }`}
        >
          <ParticipantTile
            trackRef={cam2}
            className='pointer-events-none h-full w-full object-cover'
          />
          {isEditMode && isHost && (
            <button
              onMouseDown={handleMenuMouseDown}
              onClick={(e) => handleMenuClick(e, 'cam2')}
              className='pointer-events-auto absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-md bg-black/80 text-white transition-all hover:scale-110 hover:bg-black'
              title='레이어 순서 변경'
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

  // ===== 모든 useEffect도 return 이전에 배치 =====
  useEffect(() => {
    onResetLayout(resetLayout);
  }, [resetLayout, onResetLayout]);

  useEffect(() => {
    if (!containerRef.current) return;

    const updateDimensions = () => {
      if (containerRef.current && gridContainerRef.current) {
        const gridWidth = gridContainerRef.current.offsetWidth - 16;
        const gridHeight = gridContainerRef.current.offsetHeight - 16;
        const calculatedRowHeight = Math.floor(gridHeight / 10);

        setContainerWidth(gridWidth);
        setRowHeight(calculatedRowHeight);

        if (canvasRef.current) {
          canvasRef.current.width = gridWidth;
          canvasRef.current.height = gridHeight;
        }

        if (previewCanvasRef.current) {
          previewCanvasRef.current.width = gridWidth;
          previewCanvasRef.current.height = gridHeight;
        }
      }
    };

    updateDimensions();

    const resizeObserver = new ResizeObserver(updateDimensions);
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isHost || !canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const drawFrame = () => {
      const canvasWidth = canvas.width;
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      filteredLayout.forEach((item) => {
        let trackRef;
        if (item.i === 'share') trackRef = screenRef;
        else if (item.i === 'cam1') trackRef = cam1;
        else if (item.i === 'cam2') trackRef = cam2;

        if (!trackRef?.publication?.track) return;

        const track = trackRef.publication.track;
        let videoElement = videoElementsRef.current.get(item.i);

        if (!videoElement) {
          videoElement = track.attach() as HTMLVideoElement;
          videoElementsRef.current.set(item.i, videoElement);
        }

        if (
          videoElement instanceof HTMLVideoElement &&
          videoElement.readyState >= 2 &&
          videoElement.videoWidth > 0 &&
          videoElement.videoHeight > 0
        ) {
          // 그리드 셀 크기(px) - padding 적용
          const gridX = (item.x / 20) * canvasWidth;
          const gridY = item.y * rowHeight;
          const gridW = (item.w / 20) * canvasWidth;
          const gridH = item.h * rowHeight;

          const videoRatio = videoElement.videoWidth / videoElement.videoHeight;
          const gridRatio = gridW / gridH;

          // ⭐ 화면 공유는 contain, 카메라는 cover
          if (item.i === 'share') {
            // object-fit: contain - 잘리지 않게 (letterbox 허용)
            let drawW = gridW;
            let drawH = gridH;
            let offsetX = 0;
            let offsetY = 0;

            if (gridRatio > videoRatio) {
              // 그리드가 더 넓음 -> 높이에 맞춤
              drawH = gridH;
              drawW = gridH * videoRatio;
              offsetX = (gridW - drawW) / 2;
            } else {
              // 그리드가 더 높음 -> 넓이에 맞춤
              drawW = gridW;
              drawH = gridW / videoRatio;
              offsetY = (gridH - drawH) / 2;
            }

            const drawX = gridX + offsetX;
            const drawY = gridY + offsetY;

            try {
              ctx.drawImage(videoElement, drawX, drawY, drawW, drawH);
            } catch (e) {
              console.warn('Canvas draw error:', e);
            }
          } else {
            // object-fit: cover - 잘려서 꽉 채움 (cam1, cam2)
            let sourceX = 0;
            let sourceY = 0;
            let sourceWidth = videoElement.videoWidth;
            let sourceHeight = videoElement.videoHeight;

            if (gridRatio > videoRatio) {
              // 그리드가 더 넓음 -> 비디오 높이를 crop
              sourceHeight = videoElement.videoWidth / gridRatio;
              sourceY = (videoElement.videoHeight - sourceHeight) / 2;
            } else {
              // 그리드가 더 높음 -> 비디오 너비를 crop
              sourceWidth = videoElement.videoHeight * gridRatio;
              sourceX = (videoElement.videoWidth - sourceWidth) / 2;
            }

            try {
              ctx.save();
              ctx.translate(gridX + gridW, gridY); // 가로 위치를 우측 끝으로 옮긴 후
              ctx.scale(-1, 1); // 좌우 반전 (수평 스케일 -1)
              ctx.drawImage(
                videoElement,
                sourceX,
                sourceY,
                sourceWidth,
                sourceHeight,
                0, // 반전 상태에서는 x=0부터 그려야 함
                0, // 원래 y 위치 상대적으로 유지
                gridW,
                gridH
              );
              ctx.restore();
            } catch (e) {
              console.warn('Canvas draw error:', e);
            }
          }
        }
      });

      // 미리보기 그리기
      if (showPreview && previewCanvasRef.current) {
        const previewCanvas = previewCanvasRef.current;
        const previewCtx = previewCanvas.getContext('2d', { alpha: false });
        if (previewCtx) {
          previewCtx.drawImage(canvas, 0, 0);
        }
      }

      animationFrameRef.current = requestAnimationFrame(drawFrame);
    };

    drawFrame();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      videoElementsRef.current.forEach((videoEl) => {
        videoEl.pause();
        videoEl.remove();
      });
      videoElementsRef.current.clear();
    };
  }, [isHost, filteredLayout, screenRef, cam1, cam2, rowHeight, showPreview]);

  useEffect(() => {
    if (!isHost || !canvasRef.current || !localParticipant) return;

    const publishCompositeTrack = async () => {
      try {
        if (publishedTrackRef.current) {
          await localParticipant.unpublishTrack(publishedTrackRef.current);
          publishedTrackRef.current.stop();
          publishedTrackRef.current = null;
        }

        const stream = canvasRef.current!.captureStream(30);
        const videoTrack = stream.getVideoTracks()[0];

        if (!videoTrack) {
          console.error('Canvas에서 video track을 가져올 수 없습니다');
          return;
        }

        const localTrack = new LocalVideoTrack(videoTrack);

        await localParticipant.publishTrack(localTrack, {
          name: 'host_composite_track',
          source: Track.Source.Unknown,
        });

        publishedTrackRef.current = localTrack;
        console.log('호스트 통합 트랙 발행 완료 (Unknown source)');
      } catch (error) {
        console.error('통합 트랙 발행 실패:', error);
      }
    };

    const timer = setTimeout(() => {
      publishCompositeTrack();
    }, 500);

    return () => {
      clearTimeout(timer);
      if (publishedTrackRef.current && localParticipant) {
        localParticipant
          .unpublishTrack(publishedTrackRef.current)
          .catch(console.error);
        publishedTrackRef.current.stop();
        publishedTrackRef.current = null;
      }
    };
  }, [isHost, localParticipant]);

  useEffect(() => {
    if (!showPreview || !previewCanvasRef.current || !canvasRef.current) return;

    const syncCanvasSize = () => {
      if (previewCanvasRef.current && canvasRef.current) {
        previewCanvasRef.current.width = canvasRef.current.width;
        previewCanvasRef.current.height = canvasRef.current.height;

        const previewCtx = previewCanvasRef.current.getContext('2d', {
          alpha: false,
        });
        if (previewCtx) {
          previewCtx.drawImage(canvasRef.current, 0, 0);
        }
      }
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        syncCanvasSize();
      });
    });
  }, [showPreview]);

  // ===== 모든 hooks 이후에 조건부 렌더링 처리 =====

  // 일반 사용자 + 호스트 composite track 있음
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
            backgroundColor: '#1f2937',
          }}
        />
      </div>
    );
  }

  // 일반 사용자 + 호스트 composite track 없음 (로딩 중)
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

  // 호스트 뷰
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
          style={{
            height: '100%',
          }}
          layout={filteredLayout}
          cols={20}
          rowHeight={rowHeight}
          width={containerWidth}
          containerPadding={[0, 0]}
          margin={[0, 0]}
          onDragStop={onDragStop}
          onResizeStop={onResizeStop}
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
                title='닫기'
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
              <canvas
                ref={previewCanvasRef}
                style={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: '70vh',
                  objectFit: 'contain',
                }}
              />
            </div>

            <div className='mt-4 flex items-center justify-between'>
              <p className='text-sm text-gray-400'>
                이 화면이 참가자와 녹화본에 표시됩니다
              </p>
              <div className='text-sm text-gray-500'>
                {canvasRef.current?.width} × {canvasRef.current?.height}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .react-grid-item {
          transition: none;
        }
        .react-grid-item.react-grid-placeholder {
          background: rgba(59, 130, 246, 0.3);
          border: 2px dashed rgba(59, 130, 246, 0.8);
          border-radius: 0.5rem;
        }
        .react-grid-item > .react-resizable-handle {
          opacity: ${isEditMode ? 1 : 0};
          pointer-events: ${isEditMode ? 'auto' : 'none'};
        }
        .layout {
          pointer-events: ${isEditMode ? 'auto' : 'none'};
        }
        .react-resizable-handle {
          width: 24px !important;
          height: 24px !important;
        }
        .react-grid-item.resizing {
          opacity: 0.9;
        }  
        .react-grid-item > .react-resizable-handle::after {
          width: 12px !important;
          height: 12px !important;
          border-right: 3px solid rgba(59, 130, 246, 0.9) !important;
          border-bottom: 3px solid rgba(59, 130, 246, 0.9) !important;
          right: 4px !important;
          bottom: 4px !important;
        }
        .react-grid-item > .react-resizable-handle {
          border-radius: 4px;
        }
        .layout > * {
          pointer-events: auto;
        }
      `}</style>
    </div>
  );
};

export default StageLayout;
