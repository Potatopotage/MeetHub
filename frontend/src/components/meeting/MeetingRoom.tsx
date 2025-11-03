import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import { useState, useCallback } from 'react';
import MeetingHeader from './MeetingHeader';
import PresentationSlide from './PresentationSlide';
import MeetingControlBar from './HostControlBar';
import ParticipantControlBar from './ParticipantControlBar';
import CameraTilesPrimary from './CameraTilesPrimary';
import CameraTilesSecondary from './CameraTilesSecondary';
import Sidebar from './Sidebar';

export interface MeetingRoomProps {
  serverUrl: string;
  token: string;
  isHost: boolean;
}

const MeetingRoom = ({ serverUrl, token, isHost }: MeetingRoomProps) => {
  const [shareHeight, setShareHeight] = useState<number | null>(null);
  const handleShareResize = useCallback((h: number) => {
    setShareHeight(h);
  }, []);
  return (
    <LiveKitRoom
      serverUrl={serverUrl!}
      token={token!}
      connect
      audio
      video={false}
    >
      <div className='relative flex h-screen flex-col overflow-hidden bg-gray-800'>
        <Sidebar />
        <div className='relative z-10 flex-shrink-0'>
          <MeetingHeader />
        </div>
        <div className='flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-1 overflow-hidden px-4 pr-16 pb-2 pt-4 md:flex-row md:px-20 md:pr-20'>
          <div className='flex h-full w-full min-w-0 max-w-screen-xl items-center justify-center md:flex-[4_1_0%]'>
            <PresentationSlide onResize={handleShareResize} />
          </div>
          <div
            className='flex h-full w-full min-w-0 flex-col gap-y-1 md:max-w-[420px] md:flex-[3_1_0%]'
            style={{ height: shareHeight ? `${shareHeight}px` : undefined }}
          >
            <div className='flex min-h-0 flex-1 rounded-lg bg-white shadow-lg'>
              <CameraTilesPrimary />
            </div>
            <div className='flex min-h-0 flex-1 rounded-lg bg-white shadow-lg'>
              <CameraTilesSecondary />
            </div>
          </div>
        </div>
        <div className='relative z-0 flex-shrink-0'>
          {isHost ? <MeetingControlBar /> : <ParticipantControlBar />}
        </div>
        <RoomAudioRenderer />
      </div>
    </LiveKitRoom>
  );
};

export default MeetingRoom;
