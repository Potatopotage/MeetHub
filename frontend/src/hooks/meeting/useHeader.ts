import { useState, useEffect } from 'react';

/**
 * 헤더에서 사용할 현재 시간을 반환하는 커스텀 훅
 * @returns 현재 시간 문자열 (MM:SS 형식)
 */
export function useHeaderTime() {
  const [currentTime, setCurrentTime] = useState('00:00');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const seconds = now.getSeconds().toString().padStart(2, '0');
      setCurrentTime(`${minutes}:${seconds}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return currentTime;
}

