import { useEffect, useRef } from 'react';

export interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onBringForward: () => void;
  onSendBackward: () => void;
}

const ContextMenu = ({
  x,
  y,
  onClose,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
}: ContextMenuProps) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // ✅ 뷰포트 경계 감지 및 위치 조정
  useEffect(() => {
    if (!menuRef.current) return;

    const menu = menuRef.current;
    const rect = menu.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let adjustedX = x;
    let adjustedY = y;

    // 오른쪽 경계 체크
    if (rect.right > viewportWidth) {
      adjustedX = x - rect.width;
    }

    // 아래쪽 경계 체크
    if (rect.bottom > viewportHeight) {
      adjustedY = y - rect.height;
    }

    // 왼쪽 경계 체크 (음수 방지)
    if (adjustedX < 0) {
      adjustedX = 8;
    }

    // 위쪽 경계 체크 (음수 방지)
    if (adjustedY < 0) {
      adjustedY = 8;
    }

    menu.style.left = `${adjustedX}px`;
    menu.style.top = `${adjustedY}px`;
  }, [x, y]);

  // ✅ 외부 클릭 시 메뉴 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    // Escape 키로 닫기
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  return (
    <>
      {/* 오버레이 */}
      <div className='fixed inset-0 z-[100]' onClick={onClose} />

      {/* 메뉴 */}
      <div
        ref={menuRef}
        className='fixed z-[101] min-w-[180px] rounded-lg border border-white/20 bg-gray-900/95 shadow-xl backdrop-blur-sm'
        style={{ left: x, top: y }}
      >
        <div className='p-1'>
          {/* 맨 앞으로 */}
          <button
            onClick={() => {
              onBringToFront();
              onClose();
            }}
            className='flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-white transition-colors hover:bg-blue-500/20'
          >
            <svg
              className='h-4 w-4'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M5 15l7-7 7 7'
              />
            </svg>
            맨 앞으로
          </button>

          {/* 앞으로 */}
          <button
            onClick={() => {
              onBringForward();
              onClose();
            }}
            className='flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-white transition-colors hover:bg-blue-500/20'
          >
            <svg
              className='h-4 w-4'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M5 10l7-7m0 0l7 7m-7-7v18'
              />
            </svg>
            앞으로
          </button>

          <div className='my-1 h-px bg-white/10' />

          {/* 뒤로 */}
          <button
            onClick={() => {
              onSendBackward();
              onClose();
            }}
            className='flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-white transition-colors hover:bg-blue-500/20'
          >
            <svg
              className='h-4 w-4'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M19 14l-7 7m0 0l-7-7m7 7V3'
              />
            </svg>
            뒤로
          </button>

          {/* 맨 뒤로 */}
          <button
            onClick={() => {
              onSendToBack();
              onClose();
            }}
            className='flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-white transition-colors hover:bg-blue-500/20'
          >
            <svg
              className='h-4 w-4'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M19 9l-7 7-7-7'
              />
            </svg>
            맨 뒤로
          </button>
        </div>
      </div>
    </>
  );
};

export default ContextMenu;
