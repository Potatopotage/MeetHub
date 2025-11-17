import { useState, useEffect, useMemo } from 'react';

interface MeetingTimerProps {
  createdAt: string | null;
}

function MeetingTimer({ createdAt }: MeetingTimerProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    if (!createdAt) return;

    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, [createdAt]);

  const elapsedTime = useMemo(() => {
    if (!createdAt) return null;

    const start = new Date(createdAt);
    const now = currentTime;
    const diff = now.getTime() - start.getTime();

    if (diff < 0) return null;

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }, [createdAt, currentTime]);

  if (!createdAt || !elapsedTime) return null;

  return (
    <span className='text-xs font-medium text-white md:text-sm'>
      {elapsedTime}
    </span>
  );
}

export default MeetingTimer;
