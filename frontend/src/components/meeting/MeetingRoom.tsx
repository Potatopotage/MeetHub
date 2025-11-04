import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import MeetingHeader from './MeetingHeader';
import HostControlBar from './HostControlBar';
import ParticipantControlBar from './ParticipantControlBar';
import Sidebar from './Sidebar';
import StageLayout from './StageLayout';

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
      options={{
        adaptiveStream: true,
        dynacast: true,
        stopLocalTrackOnUnpublish: false,
      }}
    >
      <div className='relative flex h-screen flex-col bg-gray-800'>
        <Sidebar />
        <div className='relative z-10 flex-shrink-0'>
          <MeetingHeader />
        </div>

        <div className='flex min-h-0 w-full flex-1'>
          <StageLayout sidebarPx={88} />
        </div>

        <div className='relative z-0 flex-shrink-0'>
          {isHost ? <HostControlBar /> : <ParticipantControlBar />}
        </div>
        <RoomAudioRenderer />
      </div>
    </LiveKitRoom>
  );
};

export default MeetingRoom;
