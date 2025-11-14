import { useMeetingStore } from '../../store/useMeetingStore';
// import { useHeaderTime } from '../../hooks/meeting/useHeader';

function MeetingHeader() {
  const storedDisplayName = useMeetingStore((s) => s.displayName);
  // const currentTime = useHeaderTime();

  return (
    <div className='bg-base-color2-light flex h-11 items-center justify-between px-2 text-white md:px-4'>
      {/* Left side - Title and Logo */}
      <div className='flex items-center space-x-2 p-2 md:space-x-4'>
        <h1 className='text-sm font-semibold md:text-lg'>
          {storedDisplayName}
        </h1>
      </div>

      {/* Right side - Time and window controls */}
      <div className='flex items-center space-x-1 md:space-x-2'>
        <span className='text-xs font-medium text-white md:text-sm'>
          {/* {currentTime} 오른쪽 끝 헤더바에 시간 표시하지 않고 비워뒀습니다.*/}
        </span>
      </div>
    </div>
  );
}

export default MeetingHeader;
