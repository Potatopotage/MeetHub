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
  roomId: string;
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

function RoomDisconnectHandler({
  isHost,
  currentRoomId,
}: {
  isHost: boolean;
  currentRoomId: string;
}) {
  const room = useRoomContext();
  const navigate = useNavigate();
  const clear = useMeetingStore((s) => s.clear);
  const storedRoomId = useMeetingStore((s) => s.roomId);
  const hasHydrated = useMeetingStore((s) => s._hasHydrated);
  const { showError } = useToast();

  useEffect(() => {
    if (!room) return;

    // ⭐ 수정: storedRoomId가 존재하고 현재 roomId와 다를 때만 클리어
    if (hasHydrated && storedRoomId && storedRoomId !== currentRoomId) {
      console.warn('Room ID mismatch, clearing store');
      clear();
    }

    sessionStorage.removeItem('meeting-refreshing');

    const handleBeforeUnload = () => {
      sessionStorage.setItem('meeting-refreshing', 'true');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    const handleDisconnect = () => {
      const isRefreshing = sessionStorage.getItem('meeting-refreshing');
      if (isRefreshing === 'true') {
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
  }, [
    room,
    navigate,
    clear,
    showError,
    isHost,
    currentRoomId,
    storedRoomId,
    hasHydrated,
  ]);

  return null;
}

const MeetingRoom = ({
  serverUrl,
  token,
  isHost,
  roomId,
}: MeetingRoomProps) => {
  const { enabled: captionsOn, toggle: toggleCaptions } =
    useCaptionsState(false);

  const storedRoomId = useMeetingStore((s) => s.roomId);
  const hasHydrated = useMeetingStore((s) => s._hasHydrated);
  const clear = useMeetingStore((s) => s.clear);

  // ⭐ 수정: storedRoomId가 존재하고 현재 roomId와 다를 때만 클리어
  useEffect(() => {
    if (hasHydrated && storedRoomId && storedRoomId !== roomId) {
      console.warn('Room ID validation failed, clearing store');
      clear();
    }
  }, [roomId, storedRoomId, clear, hasHydrated]);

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
        <RoomDisconnectHandler isHost={isHost} currentRoomId={roomId} />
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
