import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import MeetingHeader from './MeetingHeader';
import PresentationSlide from './PresentationSlide';
import MeetingControlBar from './HostControlBar';
import ParticipantControlBar from './ParticipantControlBar';
import CameraTilesPrimary from './CameraTilesPrimary';
import Sidebar from './Sidebar';

export interface MeetingRoomProps {
  serverUrl: string;
  token: string;
  isHost: boolean;
}

const MeetingRoom = ({ serverUrl, token, isHost }: MeetingRoomProps) => {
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
        <div className='flex min-h-0 w-full flex-1 flex-row items-center justify-center gap-1 overflow-hidden px-20 pb-2 pr-20 pt-4'>
          <div className='flex h-full min-w-0 max-w-screen-xl flex-[4_1_0%] items-stretch rounded-lg bg-white shadow-lg'>
            <PresentationSlide />
          </div>
          <div className='flex h-full min-w-0 max-w-[420px] flex-[3_1_0%] flex-col gap-y-1'>
            <div className='flex min-h-0 flex-1'>
              <CameraTilesPrimary />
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
