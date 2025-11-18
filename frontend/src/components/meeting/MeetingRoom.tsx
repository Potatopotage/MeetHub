import { useRef, useState } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useRoomContext,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { useNavigate } from 'react-router-dom';
import { RoomEvent } from 'livekit-client';
import { useEffect } from 'react';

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
import { useHighlightPositions } from '../../hooks/meeting/useHighlightPositions';
import { useTutorialSteps } from '../../hooks/meeting/useTutorialSteps';
import { useMeetingStore } from '../../store/useMeetingStore';
import { useToast } from '../../hooks/common/useToast';

export interface MeetingRoomProps {
  serverUrl: string;
  token: string;
  isHost: boolean;
}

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
function RoomDisconnectHandler({ isHost }: { isHost: boolean }) {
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
      // showError('회의가 종료되었습니다.');
      clear();
      navigate('/home');
    };

    room.on(RoomEvent.Disconnected, handleDisconnect);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      room.off(RoomEvent.Disconnected, handleDisconnect);
    };
  }, [room, navigate, clear, showError, isHost]);

  return null;
}

const MeetingRoom = ({ serverUrl, token, isHost }: MeetingRoomProps) => {
  const { enabled: captionsOn, toggle: toggleCaptions } =
    useCaptionsState(false);

  const [isEditMode, setIsEditMode] = useState(false);
  const resetLayoutRef = useRef<(() => void) | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  // Refs
  const recordButtonRef = useRef<HTMLButtonElement>(null!);
  const summaryButtonRef = useRef<HTMLButtonElement>(null!);
  const screenShareButtonRef = useRef<HTMLButtonElement>(null!);
  const screenEditButtonRef = useRef<HTMLButtonElement>(null!);
  const captionButtonRef = useRef<HTMLButtonElement>(null!);
  const participantButtonRef = useRef<HTMLButtonElement>(null!);
  const chattingButtonRef = useRef<HTMLButtonElement>(null!);
  const previewButtonRef = useRef<HTMLButtonElement>(null!);

  // 하이라이트 위치 추적
  const highlightPositions = useHighlightPositions({
    record: recordButtonRef,
    summary: summaryButtonRef,
    screen: screenShareButtonRef,
    screenEdit: screenEditButtonRef,
    caption: captionButtonRef,
    participant: participantButtonRef,
    chatting: chattingButtonRef,
  });

  // 튜토리얼 단계 생성
  const tutorialSteps = useTutorialSteps(highlightPositions, isHost);

  // 튜토리얼 상태 관리
  const role: 'host' | 'guest' = isHost ? 'host' : 'guest';
  const { open, setOpen, completeTutorial, skipTutorial } =
    useTutorialModal(role);
  const [stepIdx, setStepIdx] = useState(0);

  const handleRestartTutorial = () => {
    setStepIdx(0);
    setOpen(true);
  };

  const handleTogglePreview = () => {
    setShowPreview((prev) => !prev);
  };

  return (
    <LiveKitRoom
      serverUrl={serverUrl}
      token={token}
      connect
      audio={false}
      video={false}
      options={{
        adaptiveStream: true,
        dynacast: true,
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
        <RoomDisconnectHandler isHost={isHost} />
        <div className='relative flex h-screen flex-col bg-gray-800'>
          <Sidebar />
          <div className='relative flex-shrink-0'>
            <MeetingHeader
              isHost={isHost}
              isEditMode={isEditMode}
              onToggleEditMode={() => setIsEditMode(!isEditMode)}
              screenEditButtonRef={screenEditButtonRef}
              onResetLayout={() => resetLayoutRef.current?.()}
            />
          </div>

          <div className='flex min-h-0 w-full flex-1'>
            <StageLayout
              isHost={isHost}
              isEditMode={isEditMode}
              showPreview={showPreview}
              onClosePreview={() => setShowPreview(false)}
              onResetLayout={(resetFn) => {
                resetLayoutRef.current = resetFn;
              }}
            />
          </div>

          <LiveCaptions enabled={captionsOn} />

          <div className='relative z-0 flex-shrink-0'>
            {isHost ? (
              <HostControlBar
                captionsOn={captionsOn}
                onToggleCaptions={toggleCaptions}
                isEditMode={isEditMode}
                onToggleEditMode={() => setIsEditMode(!isEditMode)}
                onTogglePreview={handleTogglePreview}
                showPreview={showPreview}
                onResetLayout={() => resetLayoutRef.current?.()}
                recordButtonRef={recordButtonRef}
                summaryButtonRef={summaryButtonRef}
                screenShareButtonRef={screenShareButtonRef}
                captionButtonRef={captionButtonRef}
                participantButtonRef={participantButtonRef}
                chattingButtonRef={chattingButtonRef}
                previewButtonRef={previewButtonRef}
                isTutorialActive={open}
                currentTutorialStep={open ? stepIdx : -1}
                onRestartTutorial={handleRestartTutorial}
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
                isTutorialActive={open}
                currentTutorialStep={open ? stepIdx : -1}
                onRestartTutorial={handleRestartTutorial}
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
