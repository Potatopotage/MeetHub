import { useMeetingStore } from '../../store/useMeetingStore';
import MeetingTimer from './MeetingTimer';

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

  return (
    <div className='bg-base-color2-light flex h-11 items-center justify-between px-2 text-white md:px-4'>
      {/* Left side - Title and Layout buttons */}
      <div className='flex items-center space-x-2 p-2 md:space-x-4'>
        <h1 className='text-sm font-semibold md:text-lg'>
          {storedDisplayName}
        </h1>
        {isHost && (
          <>
            <button
              onClick={onToggleEditMode}
              className='rounded border border-white/30 bg-black/70 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-black/90 md:px-4 md:py-2 md:text-sm'
            >
              {isEditMode ? '편집 완료' : '레이아웃 편집'}
            </button>
            <button
              onClick={onResetLayout}
              className='rounded border border-white/30 bg-black/70 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-black/90 md:px-4 md:py-2 md:text-sm'
            >
              레이아웃 초기화
            </button>
          </>
        )}
      </div>

      {/* Right side - Time and window controls */}
      <div className='flex items-center space-x-1 md:space-x-2'>
        <MeetingTimer createdAt={createdAt} />
      </div>
    </div>
  );
}

export default MeetingHeader;
