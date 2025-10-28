import { useState, useEffect } from 'react';


function MeetingHeader() {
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

  return (
    <div className="bg-black text-white px-2 md:px-4 py-2 md:py-3 flex items-center justify-between">
      {/* Left side - Title and Logo */}
      <div className="flex items-center space-x-2 md:space-x-4">
        <h1 className="text-sm md:text-lg font-semibold">MeetHub</h1>
      </div>

      {/* Right side - Time and window controls */}
      <div className="flex items-center space-x-1 md:space-x-2">
        <span className="text-xs md:text-sm font-medium text-white">{currentTime}</span>
      </div>
    </div>
  );
}

export default MeetingHeader;
