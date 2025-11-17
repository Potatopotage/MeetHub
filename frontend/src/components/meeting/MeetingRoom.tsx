import { useEffect, useRef, useState } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useRoomContext,
} from '@livekit/components-react';
import { useNavigate } from 'react-router-dom';
import { RoomEvent } from 'livekit-client';
import MeetingHeader from './MeetingHeader';
import HostControlBar from './HostControlBar';
import ParticipantControlBar from './ParticipantControlBar';
import Sidebar from './Sidebar';
import StageLayout from './StageLayout';
import CaptionsOverlay from '../captions/CaptionsOverlay';
import TutorialModal from './TutorialModal';
import { useCaptionsState } from '../../hooks/meeting/useCaptions';
import { ChatBridgeProvider } from '../../hooks/meeting/useLivekitChatBridge';
import { useMeetingSummaryStream } from '../../hooks/meeting/useMeetingSummaryStream';
import { useLivekitCaptions } from '../../hooks/meeting/useLivekitCaptions';
import { useTutorialModal } from '../../hooks/meeting/useTutorials';
import { useMeetingStore } from '../../store/useMeetingStore';
import { useToast } from '../../hooks/common/useToast';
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

// 방 삭제 시 참가자에게 알림 및 리다이렉트 처리
function RoomDisconnectHandler() {
  const room = useRoomContext();
  const navigate = useNavigate();
  const clear = useMeetingStore((s) => s.clear);
  const { showError } = useToast();

  useEffect(() => {
    if (!room) return;

    // 페이지 로드 시 새로고침 플래그 제거 (이전 세션에서 남아있을 수 있음)
    sessionStorage.removeItem('meeting-refreshing');

    // 새로고침이나 페이지 닫기 전에 플래그 설정
    const handleBeforeUnload = () => {
      sessionStorage.setItem('meeting-refreshing', 'true');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    const handleDisconnect = () => {
      // 새로고침/페이지 닫기로 인한 disconnect인 경우 clear() 호출하지 않음
      const isRefreshing = sessionStorage.getItem('meeting-refreshing');
      if (isRefreshing === 'true') {
        // 플래그 제거 (다음 로드 시 정상 동작하도록)
        sessionStorage.removeItem('meeting-refreshing');
        return;
      }

      // 실제 회의 종료인 경우에만 처리
      showError('회의가 종료되었습니다.');
      clear();
      navigate('/home');
    };

    room.on(RoomEvent.Disconnected, handleDisconnect);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      room.off(RoomEvent.Disconnected, handleDisconnect);
    };
  }, [room, navigate, clear, showError]);

  return null;
}

const MeetingRoom = ({ serverUrl, token, isHost }: MeetingRoomProps) => {
  const { enabled: captionsOn, toggle: toggleCaptions } =
    useCaptionsState(false);

  // 레이아웃 편집 모드 상태 관리
  const [isEditMode, setIsEditMode] = useState(false);
  const resetLayoutRef = useRef<(() => void) | null>(null);

  const recordButtonRef = useRef<HTMLButtonElement>(null);
  const summaryButtonRef = useRef<HTMLButtonElement>(null);
  const screenShareButtonRef = useRef<HTMLButtonElement>(null);
  const captionButtonRef = useRef<HTMLButtonElement>(null);
  const participantButtonRef = useRef<HTMLButtonElement>(null);
  const chattingButtonRef = useRef<HTMLButtonElement>(null);
  const [highlightPositions, setHighlightPositions] = useState<{
    record: DOMRect | null;
    summary: DOMRect | null;
    screen: DOMRect | null;
    caption: DOMRect | null;
    participant: DOMRect | null;
    chatting: DOMRect | null;
  }>({
    record: null,
    summary: null,
    screen: null,
    caption: null,
    participant: null,
    chatting: null,
  });
  useEffect(() => {
    const updatePositions = () => {
      setHighlightPositions({
        record: recordButtonRef.current?.getBoundingClientRect() ?? null,
        summary: summaryButtonRef.current?.getBoundingClientRect() ?? null,
        screen: screenShareButtonRef.current?.getBoundingClientRect() ?? null,
        caption: captionButtonRef.current?.getBoundingClientRect() ?? null,
        participant:
          participantButtonRef.current?.getBoundingClientRect() ?? null,
        chatting: chattingButtonRef.current?.getBoundingClientRect() ?? null,
      });
    };

    const timeoutId = setTimeout(updatePositions, 100);
    window.addEventListener('resize', updatePositions);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', updatePositions);
    };
  }, []);

  const role: 'host' | 'guest' = isHost ? 'host' : 'guest';
  const { open, completeTutorial, skipTutorial } = useTutorialModal(role);

  const hostTutorialSteps: Array<{
    title: string;
    content: string;
    highlightStyle: React.CSSProperties;
  }> = [
    {
      title: '녹화',
      content: '화면을 녹화해 회의록으로 만들 수 있습니다',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.record
          ? highlightPositions.record.top + window.scrollY - 10
          : 0,
        left: highlightPositions.record
          ? highlightPositions.record.left + window.scrollX - 10
          : 0,
        width: highlightPositions.record
          ? highlightPositions.record.width + 20
          : 0,
        height: highlightPositions.record
          ? highlightPositions.record.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
    {
      title: '화면 공유',
      content: '화면을 공유해 회의를 진행하세요',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.screen
          ? highlightPositions.screen.top + window.scrollY - 10
          : 0,
        left: highlightPositions.screen
          ? highlightPositions.screen.left + window.scrollX - 10
          : 0,
        width: highlightPositions.screen
          ? highlightPositions.screen.width + 20
          : 0,
        height: highlightPositions.screen
          ? highlightPositions.screen.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
    {
      title: '자막',
      content: '자막을 사용해 회의를 진행해 보세요',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.caption
          ? highlightPositions.caption.top + window.scrollY - 10
          : 0,
        left: highlightPositions.caption
          ? highlightPositions.caption.left + window.scrollX - 10
          : 0,
        width: highlightPositions.caption
          ? highlightPositions.caption.width + 20
          : 0,
        height: highlightPositions.caption
          ? highlightPositions.caption.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
    {
      title: '요약',
      content: '잠시 놓쳤나요? 요약을 확인해 보세요',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.summary
          ? highlightPositions.summary.top + window.scrollY - 10
          : 0,
        left: highlightPositions.summary
          ? highlightPositions.summary.left + window.scrollX - 10
          : 0,
        width: highlightPositions.summary
          ? highlightPositions.summary.width + 20
          : 0,
        height: highlightPositions.summary
          ? highlightPositions.summary.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
    {
      title: '참가자',
      content: '회의 참가자 목록을 확인해 보세요',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.participant
          ? highlightPositions.participant.top + window.scrollY - 10
          : 0,
        left: highlightPositions.participant
          ? highlightPositions.participant.left + window.scrollX - 10
          : 0,
        width: highlightPositions.participant
          ? highlightPositions.participant.width + 20
          : 0,
        height: highlightPositions.participant
          ? highlightPositions.participant.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
    {
      title: '채팅',
      content: '참가자들과 채팅으로 소통할 수 있어요',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.chatting
          ? highlightPositions.chatting.top + window.scrollY - 10
          : 0,
        left: highlightPositions.chatting
          ? highlightPositions.chatting.left + window.scrollX - 10
          : 0,
        width: highlightPositions.chatting
          ? highlightPositions.chatting.width + 20
          : 0,
        height: highlightPositions.chatting
          ? highlightPositions.chatting.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
  ];

  const guestTutorialSteps: Array<{
    title: string;
    content: string;
    highlightStyle: React.CSSProperties;
  }> = [
    {
      title: '자막',
      content: '자막을 사용해 회의를 진행해 보세요',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.caption
          ? highlightPositions.caption.top + window.scrollY - 10
          : 0,
        left: highlightPositions.caption
          ? highlightPositions.caption.left + window.scrollX - 10
          : 0,
        width: highlightPositions.caption
          ? highlightPositions.caption.width + 20
          : 0,
        height: highlightPositions.caption
          ? highlightPositions.caption.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
    {
      title: '요약',
      content: '잠시 놓쳤나요? 요약을 확인해 보세요',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.summary
          ? highlightPositions.summary.top + window.scrollY - 10
          : 0,
        left: highlightPositions.summary
          ? highlightPositions.summary.left + window.scrollX - 10
          : 0,
        width: highlightPositions.summary
          ? highlightPositions.summary.width + 20
          : 0,
        height: highlightPositions.summary
          ? highlightPositions.summary.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
    {
      title: '참가자',
      content: '회의 참가자 목록을 확인해 보세요',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.participant
          ? highlightPositions.participant.top + window.scrollY - 10
          : 0,
        left: highlightPositions.participant
          ? highlightPositions.participant.left + window.scrollX - 10
          : 0,
        width: highlightPositions.participant
          ? highlightPositions.participant.width + 20
          : 0,
        height: highlightPositions.participant
          ? highlightPositions.participant.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
    {
      title: '채팅',
      content: '참가자들과 채팅으로 소통할 수 있어요',
      highlightStyle: {
        position: 'absolute',
        top: highlightPositions.chatting
          ? highlightPositions.chatting.top + window.scrollY - 10
          : 0,
        left: highlightPositions.chatting
          ? highlightPositions.chatting.left + window.scrollX - 10
          : 0,
        width: highlightPositions.chatting
          ? highlightPositions.chatting.width + 20
          : 0,
        height: highlightPositions.chatting
          ? highlightPositions.chatting.height + 20
          : 0,
        borderRadius: '5px',
        border: '2px solid rgb(0, 94, 255)',
        pointerEvents: 'none',
      },
    },
  ];

  const tutorialSteps = isHost ? hostTutorialSteps : guestTutorialSteps;
  const [stepIdx, setStepIdx] = useState(0);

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
      {open && (
        <TutorialModal
          steps={tutorialSteps}
          currentStep={stepIdx}
          onPrev={() =>
            stepIdx > 0 ? setStepIdx(stepIdx - 1) : completeTutorial()
          }
          onNext={() =>
            stepIdx < tutorialSteps.length - 1
              ? setStepIdx(stepIdx + 1)
              : completeTutorial()
          }
          onSkip={skipTutorial}
        />
      )}
      <ChatBridgeProvider>
        <SummaryStreamBridge enabled={true} />
        <RoomDisconnectHandler />
        <div className='relative flex h-screen flex-col bg-gray-800'>
          <Sidebar />
          <div className='relative flex-shrink-0'>
            <MeetingHeader
              isHost={isHost}
              isEditMode={isEditMode}
              onToggleEditMode={() => setIsEditMode(!isEditMode)}
              onResetLayout={() => resetLayoutRef.current?.()}
            />
          </div>

          <div className='flex min-h-0 w-full flex-1'>
            <StageLayout
              isHost={isHost}
              isEditMode={isEditMode}
              onResetLayout={(resetFn) => {
                resetLayoutRef.current = resetFn;
              }}
            />
          </div>

          {/* 실시간 자막 표시 */}
          <LiveCaptions enabled={captionsOn} />

          <div className='relative z-0 flex-shrink-0'>
            {isHost ? (
              <HostControlBar
                captionsOn={captionsOn}
                onToggleCaptions={toggleCaptions}
                isEditMode={isEditMode}
                onToggleEditMode={() => setIsEditMode(!isEditMode)}
                onResetLayout={() => resetLayoutRef.current?.()}
                recordButtonRef={recordButtonRef}
                summaryButtonRef={summaryButtonRef}
                screenShareButtonRef={screenShareButtonRef}
                captionButtonRef={captionButtonRef}
                participantButtonRef={participantButtonRef}
                chattingButtonRef={chattingButtonRef}
              />
            ) : (
              <ParticipantControlBar
                captionsOn={captionsOn}
                onToggleCaptions={toggleCaptions}
                recordButtonRef={recordButtonRef}
                summaryButtonRef={summaryButtonRef}
                screenShareButtonRef={screenShareButtonRef}
                captionButtonRef={captionButtonRef}
                participantButtonRef={participantButtonRef}
                chattingButtonRef={chattingButtonRef}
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
