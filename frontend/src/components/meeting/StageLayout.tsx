import { ParticipantTile, useTracks } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { useMemo, useState, useEffect, useRef, type JSX } from 'react';
import { isLiveVideo } from '../../utils/livekitUtils';
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { useStageLayout } from '../../hooks/meeting/useStageLayout';
import ContextMenu from './ContextMenu';

export interface StageLayoutProps {
  isHost: boolean;
}

const StageLayout = ({ isHost }: StageLayoutProps) => {
  const screenRefs = useTracks([
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]);
  const camRefs = useTracks([
    { source: Track.Source.Camera, withPlaceholder: false },
  ]);

  const screenRef = useMemo(() => screenRefs.find(isLiveVideo), [screenRefs]);
  const camReal = useMemo(
    () => camRefs.filter(isLiveVideo).slice(0, 2),
    [camRefs]
  );

  const cam1 = camReal[0];
  const cam2 = camReal[1];

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1200);
  const [rowHeight, setRowHeight] = useState(60);

  const [isEditMode, setIsEditMode] = useState(false);

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    itemId: string;
  } | null>(null);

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

  // ✅ 반응형 rowHeight 계산
  useEffect(() => {
    if (!containerRef.current) return;

    const updateDimensions = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth - 16;
        const height = containerRef.current.offsetHeight;

        // 뷰포트 높이에 맞춰 rowHeight 동적 계산
        // 12행 기준으로 높이를 나눔 (조정 가능)
        const calculatedRowHeight = Math.floor(height / 12);

        setContainerWidth(width);
        setRowHeight(calculatedRowHeight);
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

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

  // 컴포넌트 맵 생성
  const componentMap = useMemo(() => {
    const map: Record<string, JSX.Element> = {};

    if (screenRef) {
      map['share'] = (
        <div
          key='share'
          className={`relative overflow-hidden rounded-lg border-2 bg-black/10 transition-all ${
            isEditMode && isHost
              ? 'border-blue-400/50 hover:border-blue-400'
              : 'border-transparent'
          }`}
        >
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
          <ParticipantTile
            key={`${screenRef.participant.identity}-${screenRef.publication?.trackSid ?? 'scr'}`}
            trackRef={screenRef}
            className='pointer-events-none h-full w-full'
          />
        </div>
      );
    }

    if (cam1) {
      map['cam1'] = (
        <div
          key='cam1'
          className={`relative overflow-hidden rounded-lg border-2 bg-black/10 transition-all ${
            isEditMode && isHost
              ? 'border-blue-400/50 hover:border-blue-400'
              : 'border-transparent'
          }`}
        >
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
          <ParticipantTile
            key={`${cam1.participant.identity}-${cam1.publication?.trackSid ?? 'cam1'}`}
            trackRef={cam1}
            className='pointer-events-none h-full w-full object-cover'
          />
        </div>
      );
    }

    if (cam2) {
      map['cam2'] = (
        <div
          key='cam2'
          className={`relative overflow-hidden rounded-lg border-2 bg-black/10 transition-all ${
            isEditMode && isHost
              ? 'border-blue-400/50 hover:border-blue-400'
              : 'border-transparent'
          }`}
        >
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
          <ParticipantTile
            key={`${cam2.participant.identity}-${cam2.publication?.trackSid ?? 'cam2'}`}
            trackRef={cam2}
            className='pointer-events-none h-full w-full object-cover'
          />
        </div>
      );
    }

    return map;
  }, [screenRef, cam1, cam2, isEditMode, isHost]);

  // filteredLayout 순서대로 children 배열 생성
  const orderedChildren = useMemo(() => {
    return filteredLayout.map((item) => componentMap[item.i]).filter(Boolean);
  }, [filteredLayout, componentMap]);

  return (
    <div className='relative h-full w-full' ref={containerRef}>
      {/* 편집 모드 컨트롤 바 */}
      <div className='absolute -top-10 right-2 z-[1000] flex gap-2'>
        {isHost ? (
          <>
            <button
              onClick={() => {
                setIsEditMode(!isEditMode);
                setContextMenu(null);
              }}
              className='rounded border border-white/30 bg-black/70 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black/90'
            >
              {isEditMode ? '편집 완료' : '레이아웃 편집'}
            </button>
            <button
              onClick={resetLayout}
              className='rounded border border-white/30 bg-black/70 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black/90'
            >
              레이아웃 초기화
            </button>
          </>
        ) : null}
      </div>

      {/* 컨텍스트 메뉴 */}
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

      {/* GridLayout - orderedChildren 사용 */}
      <div className='h-full w-full p-2'>
        <GridLayout
          style={{
            height: '100%', // ✅ calc 대신 100% 사용
          }}
          layout={filteredLayout}
          cols={12}
          rowHeight={rowHeight} // ✅ 동적 rowHeight 적용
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

      {/* react-grid-layout 커스터마이징 스타일 */}
      <style>{`
      
        .react-grid-item.react-grid-placeholder {
          background: rgba(59, 130, 246, 0.3);
          border: 2px dashed rgba(59, 130, 246, 0.8);
          border-radius: 0.5rem;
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
        
        /* ✅ 편집 모드에서만 핸들 표시 강조 */
        .react-grid-item > .react-resizable-handle {
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
};

export default StageLayout;
