import { useEffect } from 'react';
import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import MeetingHeader from './MeetingHeader';
import HostControlBar from './HostControlBar';
import ParticipantControlBar from './ParticipantControlBar';
import Sidebar from './Sidebar';
import StageLayout from './StageLayout';
import CaptionsOverlay from '../captions/CaptionsOverlay';
import { useCaptionsState } from '../../hooks/meeting/useCaptions';
import { ChatBridgeProvider } from '../../hooks/meeting/useLivekitChatBridge';
import { useMeetingSummaryStream } from '../../hooks/meeting/useMeetingSummaryStream';
import { useLivekitCaptions } from '../../hooks/meeting/useLivekitCaptions';
export interface MeetingRoomProps {
  serverUrl: string;
  token: string;
  isHost: boolean;
}

// LiveKitRoom 컨텍스트 내부에서만 자막 훅을 호출하도록 래퍼 컴포넌트 구성
function LiveCaptions({ enabled }: { enabled: boolean }) {
  const { text, reset } = useLivekitCaptions({
    topic: 'captions',
    enabled,
    accumulate: false,
    debounceMs: 100,
  });

  useEffect(() => {
    if (!enabled) reset();
  }, [enabled, reset]);

  if (!enabled) return null;
  return <CaptionsOverlay text={text} />;
}

function SummaryStreamBridge({ enabled }: { enabled: boolean }) {
  useMeetingSummaryStream(enabled);
  return null;
}

const MeetingRoom = ({ serverUrl, token, isHost }: MeetingRoomProps) => {
  const { enabled: captionsOn, toggle: toggleCaptions } =
    useCaptionsState(false);

  return (
    <LiveKitRoom
      serverUrl={serverUrl!}
      token={token!}
      connect
      audio={false}
      video={false}
      options={{
        adaptiveStream: true,
        dynacast: true,
        // 화면공유 unpublish 시 로컬 캡처 트랙도 함께 정지
        stopLocalTrackOnUnpublish: true,
      }}
    >
      <ChatBridgeProvider>
        <SummaryStreamBridge enabled={true} />
        <div className='relative flex h-screen flex-col bg-gray-800'>
          <Sidebar />
          <div className='relative z-10 flex-shrink-0'>
            <MeetingHeader />
          </div>

          <div className='flex min-h-0 w-full flex-1'>
            <StageLayout />
          </div>

          {/* 실시간 자막 표시 */}
          <LiveCaptions enabled={captionsOn} />

          <div className='relative z-0 flex-shrink-0'>
            {isHost ? (
              <HostControlBar
                captionsOn={captionsOn}
                onToggleCaptions={toggleCaptions}
              />
            ) : (
              <ParticipantControlBar
                captionsOn={captionsOn}
                onToggleCaptions={toggleCaptions}
              />
            )}
          </div>
          <RoomAudioRenderer />
        </div>
      </ChatBridgeProvider>
    </LiveKitRoom>
  );
};

export default MeetingRoom;
