import { useState, useEffect, useRef } from 'react';
import { useMeetingStore } from '../../store/useMeetingStore';
import MeetingTimer from './MeetingTimer';
import { Grid2x2 } from 'lucide-react';

interface MeetingHeaderProps {
  isHost?: boolean;
  isEditMode?: boolean;
  onToggleEditMode?: () => void;
  onResetLayout?: () => void;
}

function MeetingHeader({
  isHost = false,
  isEditMode = false,
  onToggleEditMode,
  onResetLayout,
}: MeetingHeaderProps) {
  const storedDisplayName = useMeetingStore((s) => s.displayName);
  const createdAt = useMeetingStore((s) => s.createdAt);
  const [showEditMenu, setShowEditMenu] = useState(false);
  const editMenuRef = useRef<HTMLDivElement>(null);

  // 편집 모드가 활성화되면 메뉴도 열림
  useEffect(() => {
    if (isEditMode) {
      setShowEditMenu(true);
    }
  }, [isEditMode]);

  // 편집 메뉴 외부 클릭 감지 (편집 중일 때는 닫히지 않음)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        editMenuRef.current &&
        !editMenuRef.current.contains(event.target as Node) &&
        !isEditMode
      ) {
        setShowEditMenu(false);
      }
    };

    if (showEditMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEditMenu, isEditMode]);

  return (
    <div className='bg-base-color2-light relative flex h-11 items-center justify-between overflow-y-visible px-2 text-white md:px-4'>
      {/* Left side - Title */}
      <div className='flex items-center space-x-2 p-2 md:space-x-4'>
        <h1 className='text-sm font-semibold md:text-lg'>
          {storedDisplayName}
        </h1>
      </div>

      {/* Right side - FAB 메뉴 and Time */}
      <div className='flex items-center space-x-1 md:space-x-2'>
        {isHost && (
          <div ref={editMenuRef} className='relative flex items-center gap-2'>
            {/* FAB 서브 메뉴 버튼들 - 왼쪽으로 펼쳐짐 */}
            <div className='flex items-center gap-2'>
              {/* 레이아웃 초기화 버튼 */}
              <button
                onClick={() => {
                  onResetLayout?.();
                  setShowEditMenu(false);
                }}
                className={`group relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-gray-600 bg-base-color2-light text-white shadow-lg transition-all duration-300 hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)] md:h-9 md:w-auto md:justify-center md:px-3 ${
                  showEditMenu
                    ? 'opacity-100 translate-x-0 pointer-events-auto delay-150'
                    : 'opacity-0 translate-x-2 pointer-events-none'
                }`}
                title='레이아웃 초기화'
              >
                <span className='absolute right-full mr-2 whitespace-nowrap rounded bg-gray-800 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 z-10 md:hidden'>
                  레이아웃 초기화
                </span>
                <span className='text-[10px] font-medium leading-tight md:hidden'>초기화</span>
                <span className='hidden text-xs font-medium text-white md:inline'>레이아웃 초기화</span>
              </button>
              {/* 레이아웃 편집 버튼 */}
              <button
                onClick={() => {
                  onToggleEditMode?.();
                  if (!isEditMode) {
                    setShowEditMenu(false);
                  }
                }}
                className={`group relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border bg-base-color2-light text-white shadow-lg transition-all duration-300 hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)] md:h-9 md:w-auto md:justify-center md:px-3 ${
                  isEditMode
                    ? 'border-blue-400 bg-blue-600/20'
                    : 'border-gray-600'
                } ${
                  showEditMenu
                    ? 'opacity-100 translate-x-0 pointer-events-auto delay-75'
                    : 'opacity-0 translate-x-2 pointer-events-none'
                }`}
                title={isEditMode ? '편집 완료' : '레이아웃 편집'}
              >
                <span className='absolute right-full mr-2 whitespace-nowrap rounded bg-gray-800 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 z-10 md:hidden'>
                  {isEditMode ? '편집 완료' : '레이아웃 편집'}
                </span>
                <span className='text-[10px] font-medium leading-tight md:hidden'>{isEditMode ? '완료' : '편집'}</span>
                <span className='hidden text-xs font-medium text-white md:inline'>{isEditMode ? '편집 완료' : '레이아웃 편집'}</span>
              </button>
            </div>
            {/* FAB 메인 버튼 */}
            <button
              onClick={() => setShowEditMenu(!showEditMenu)}
              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border shadow-lg transition-all duration-300 md:h-9 md:w-9 ${
                showEditMenu
                  ? 'rotate-45 border-blue-400 bg-blue-600/20 hover:shadow-[0_0_10px_rgba(59,130,246,0.35)]'
                  : 'border-gray-600 bg-base-color2-light hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)]'
              }`}
            >
              <Grid2x2 className='h-3.5 w-3.5 flex-shrink-0 text-white transition-transform duration-300 md:h-4 md:w-4' />
            </button>
          </div>
        )}
        <MeetingTimer createdAt={createdAt} />
      </div>
    </div>
  );
}

export default MeetingHeader;
