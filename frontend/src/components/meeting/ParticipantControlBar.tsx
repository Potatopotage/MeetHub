import { useEffect, useState, useRef, forwardRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useRoomContext, useDisconnectButton } from '@livekit/components-react';
import {
  Mic,
  MicOff,
  X,
  Captions,
  CaptionsOff,
  Ellipsis,
  BotMessageSquare,
  Share2,
  UsersRound,
  MessageSquareText,
  Info,
} from 'lucide-react';
import { useMeetingStore } from '../../store/useMeetingStore';
import { useToast } from '../../hooks/common/useToast';
import { useLeaveMeeting } from '../../hooks/meeting/useLeaveMeeting';
import LeaveMeetingModal from './LeaveMeetingModal';

interface ParticipantControlBarProps {
  captionsOn: boolean;
  onToggleCaptions: () => void;
  recordButtonRef?: React.Ref<HTMLButtonElement>;
  screenShareButtonRef?: React.Ref<HTMLButtonElement>;
  captionButtonRef?: React.Ref<HTMLButtonElement>;
  summaryButtonRef?: React.Ref<HTMLButtonElement>;
  participantButtonRef?: React.Ref<HTMLButtonElement>;
  chattingButtonRef?: React.Ref<HTMLButtonElement>;
  isTutorialActive?: boolean;
  currentTutorialStep?: number;
  onRestartTutorial?: () => void; // 튜토리얼 재시작 콜백 추가
}

const ParticipantControlBar = forwardRef<
  HTMLDivElement,
  ParticipantControlBarProps
>(
  ({
    captionsOn,
    onToggleCaptions,
    captionButtonRef,
    summaryButtonRef,
    participantButtonRef,
    chattingButtonRef,
    isTutorialActive = false,
    currentTutorialStep = -1,
    onRestartTutorial, // 추가된 prop
  }) => {
    const room = useRoomContext();
    const [isMuted, setIsMuted] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const micButtonRef = useRef<HTMLButtonElement>(null);

    // 회의 나가기 모달 상태관리
    const [showLeaveModal, setShowLeaveModal] = useState(false);

    const storedRoomId = useMeetingStore((s) => s.roomId);
    const setSidebarActiveItem = useMeetingStore((s) => s.setSidebarActiveItem);
    const setHideDefaultSidebar = useMeetingStore(
      (s) => s.setHideDefaultSidebar
    );
    const sidebarActiveItem = useMeetingStore((s) => s.sidebarActiveItem);
    const { showSuccess, showError } = useToast();
    const { leave } = useLeaveMeeting();

    // 튜토리얼 활성화 시 드롭다운 자동으로 열기
    useEffect(() => {
      if (isTutorialActive && [1, 2, 3].includes(currentTutorialStep)) {
        setIsDropdownOpen(true);
      } else if (!isTutorialActive) {
        setIsDropdownOpen(false);
      }
    }, [isTutorialActive, currentTutorialStep]);

    // 드롭다운 외부 클릭 감지
    useEffect(() => {
      // 튜토리얼이 활성화되어있고 1,2,3 단계에 있으면 외부 클릭 무시
      if (isTutorialActive && [1, 2, 3].includes(currentTutorialStep)) {
        return;
      }

      const handleClickOutside = (event: MouseEvent) => {
        if (
          buttonRef.current &&
          !buttonRef.current.contains(event.target as Node) &&
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setIsDropdownOpen(false);
        }
      };

      if (isDropdownOpen) {
        document.addEventListener('mousedown', handleClickOutside);
      }

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [isDropdownOpen, isTutorialActive, currentTutorialStep]);

    // 초기 상태 동기화
    useEffect(() => {
      if (!room) return;
      const lp = room.localParticipant;
      setIsMuted(!lp.isMicrophoneEnabled);
    }, [room]);

    const handleMuteToggle = async () => {
      if (!room) return;
      const next = !room.localParticipant.isMicrophoneEnabled;
      await room.localParticipant.setMicrophoneEnabled(next);
      setIsMuted(!next);
    };

    // 드롭다운 위치 계산
    const [dropdownPosition, setDropdownPosition] = useState<{
      top: number;
      right: number;
    } | null>(null);

    useEffect(() => {
      if (isDropdownOpen) {
        if (buttonRef.current) {
          const rect = buttonRef.current.getBoundingClientRect();
          setDropdownPosition({
            top: rect.top - 8,
            right: window.innerWidth - rect.right,
          });
        } else {
          setDropdownPosition({
            top: window.innerHeight - 300,
            right: 20,
          });
        }
      } else {
        setDropdownPosition(null);
      }
    }, [isDropdownOpen]);

    const { buttonProps: rawButtonProps } = useDisconnectButton({
      stopTracks: true,
    });

    const {
      onClick: livekitOnClick,
      stopTracks,
      ...disconnectProps
    } = rawButtonProps;

    const navigate = useNavigate();
    const clear = useMeetingStore((s) => s.clear);

    const handleLeaveClick = () => {
      setShowLeaveModal(true);
    };

    const handleLeaveConfirm = async () => {
      try {
        if (storedRoomId) {
          await leave({ roomId: storedRoomId });
        }
        await livekitOnClick?.();
      } catch (e: any) {
        showError(e?.message ?? '방 나가기 중 오류가 발생했습니다.');
        return;
      }
      clear();
      navigate('/home');
    };

    const handleLeaveCancel = () => {
      setShowLeaveModal(false);
    };

    // 튜토리얼 재시작 핸들러
    const handleRestartTutorial = () => {
      setIsDropdownOpen(false);
      onRestartTutorial?.();
    };

    return (
      <div className='bg-base-color2-light relative h-14 overflow-y-visible px-3 py-2 md:h-auto md:px-6'>
        <div className='mx-auto flex h-full max-w-6xl items-center'>
          <div className='flex w-full items-center justify-between gap-2'>
            <div className='flex flex-1 items-center justify-center space-x-1 overflow-x-auto overflow-y-visible py-2 md:space-x-4 md:py-2'>
              {/* 자막 버튼 */}
              <button
                ref={captionButtonRef}
                onClick={onToggleCaptions}
                aria-pressed={captionsOn}
                className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-300 md:h-10 md:w-auto md:justify-start md:space-x-2 md:px-4 ${
                  captionsOn
                    ? 'border-blue-400 bg-blue-600/20 hover:shadow-[0_0_10px_rgba(59,130,246,0.35)]'
                    : 'bg-base-color2-light border-gray-600 hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)]'
                }`}
                title={captionsOn ? '실시간 자막: 켜짐' : '실시간 자막: 꺼짐'}
              >
                {captionsOn ? (
                  <Captions className='h-4 w-4 flex-shrink-0 text-blue-300 md:h-5 md:w-5' />
                ) : (
                  <CaptionsOff className='h-4 w-4 flex-shrink-0 text-white md:h-5 md:w-5' />
                )}
                <span className='hidden whitespace-nowrap text-sm font-medium text-white md:inline'>
                  자막
                </span>
              </button>

              {/* 마이크 버튼 */}
              <button
                ref={micButtonRef}
                onClick={handleMuteToggle}
                className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-300 md:h-10 md:w-auto md:justify-start md:space-x-2 md:px-4 ${
                  !isMuted
                    ? 'border-blue-400 bg-blue-600/20 hover:shadow-[0_0_10px_rgba(59,130,246,0.35)]'
                    : 'bg-base-color2-light border-gray-600 hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)]'
                }`}
                disabled={!room}
              >
                {isMuted ? (
                  <MicOff className='h-4 w-4 text-white md:h-5 md:w-5' />
                ) : (
                  <Mic className='h-4 w-4 text-white md:h-5 md:w-5' />
                )}
                <span className='hidden text-sm font-medium text-white md:inline'>
                  마이크
                </span>
              </button>

              {/* 더보기 메뉴 버튼 */}
              <div className='relative'>
                <button
                  ref={buttonRef}
                  className='bg-base-color2-light flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-gray-600 transition-all duration-300 hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)] md:h-10 md:w-10'
                  onClick={() => {
                    if (
                      isTutorialActive &&
                      [1, 2, 3].includes(currentTutorialStep)
                    ) {
                      return;
                    }
                    setIsDropdownOpen(!isDropdownOpen);
                  }}
                >
                  <Ellipsis className='h-4 w-4 flex-shrink-0 text-white md:h-5 md:w-5' />
                </button>
              </div>

              {/* 드롭다운 메뉴 - Portal 사용 */}
              {isDropdownOpen &&
                dropdownPosition &&
                createPortal(
                  <div
                    ref={dropdownRef}
                    className='fixed w-48 overflow-hidden rounded-lg border border-gray-700 bg-gray-800 shadow-xl'
                    style={{
                      top: `${dropdownPosition.top}px`,
                      right: `${dropdownPosition.right}px`,
                      zIndex: 1001,
                      transform: 'translateY(-100%)',
                    }}
                  >
                    {/* 회의 ID 복사 */}
                    <button
                      onClick={() => {
                        if (storedRoomId) {
                          navigator.clipboard
                            .writeText(storedRoomId)
                            .then(() => {
                              showSuccess('ID가 복사되었습니다!');
                            });
                        }
                        if (
                          !isTutorialActive ||
                          ![1, 2, 3].includes(currentTutorialStep)
                        ) {
                          setIsDropdownOpen(false);
                        }
                      }}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700'
                    >
                      <Share2 className='h-4 w-4 flex-shrink-0' />
                      <span>회의 ID 복사</span>
                    </button>

                    {/* 회의 링크 복사 */}
                    <button
                      onClick={() => {
                        const currentUrl = window.location.href;
                        navigator.clipboard
                          .writeText(currentUrl)
                          .then(() => {
                            showSuccess('회의 링크가 복사되었습니다!');
                          })
                          .catch(() => {
                            showError('링크 복사에 실패했습니다.');
                          });
                        if (
                          !isTutorialActive ||
                          ![1, 2, 3].includes(currentTutorialStep)
                        ) {
                          setIsDropdownOpen(false);
                        }
                      }}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700'
                    >
                      <Share2 className='h-4 w-4 flex-shrink-0' />
                      <span>회의 링크 복사</span>
                    </button>

                    {/* 요약 버튼 - ref 연결 */}
                    <button
                      ref={summaryButtonRef}
                      onClick={() => {
                        if (sidebarActiveItem === 'summary') {
                          setSidebarActiveItem('');
                          setHideDefaultSidebar(false);
                        } else {
                          setSidebarActiveItem('summary');
                          setHideDefaultSidebar(true);
                        }
                        if (
                          !isTutorialActive ||
                          ![1, 2, 3].includes(currentTutorialStep)
                        ) {
                          setIsDropdownOpen(false);
                        }
                      }}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700'
                    >
                      <BotMessageSquare className='h-4 w-4 flex-shrink-0' />
                      <span>요약</span>
                    </button>

                    {/* 참가자 버튼 - ref 연결 */}
                    <button
                      ref={participantButtonRef}
                      onClick={() => {
                        if (sidebarActiveItem === 'contact') {
                          setSidebarActiveItem('');
                          setHideDefaultSidebar(false);
                        } else {
                          setSidebarActiveItem('contact');
                          setHideDefaultSidebar(true);
                        }
                        if (
                          !isTutorialActive ||
                          ![1, 2, 3].includes(currentTutorialStep)
                        ) {
                          setIsDropdownOpen(false);
                        }
                      }}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700'
                    >
                      <UsersRound className='h-4 w-4 flex-shrink-0' />
                      <span>참가자</span>
                    </button>

                    {/* 채팅 버튼 - ref 연결 */}
                    <button
                      ref={chattingButtonRef}
                      onClick={() => {
                        if (sidebarActiveItem === 'chat') {
                          setSidebarActiveItem('');
                          setHideDefaultSidebar(false);
                        } else {
                          setSidebarActiveItem('chat');
                          setHideDefaultSidebar(true);
                        }
                        if (
                          !isTutorialActive ||
                          ![1, 2, 3].includes(currentTutorialStep)
                        ) {
                          setIsDropdownOpen(false);
                        }
                      }}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700'
                    >
                      <MessageSquareText className='h-4 w-4 flex-shrink-0' />
                      <span>채팅</span>
                    </button>

                    {/* 도움말 버튼 - 튜토리얼 재시작 */}
                    <button
                      onClick={handleRestartTutorial}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700'
                    >
                      <Info className='h-4 w-4 flex-shrink-0' />
                      <span>도움말</span>
                    </button>
                  </div>,
                  document.body
                )}

              {/* 회의 화면 종료 버튼 */}
              <button
                {...disconnectProps}
                onClick={handleLeaveClick}
                className='flex h-9 w-9 items-center justify-center rounded-full bg-red-600 transition-colors hover:bg-red-700 md:h-10 md:w-10'
              >
                <X className='h-4 w-4 flex-shrink-0 text-white md:h-5 md:w-5' />
              </button>
            </div>
          </div>
        </div>

        {/* 회의 나가기 확인 모달 */}
        <LeaveMeetingModal
          isHost={false}
          isOpen={showLeaveModal}
          onClose={handleLeaveCancel}
          onConfirm={handleLeaveConfirm}
        />
      </div>
    );
  }
);

export default ParticipantControlBar;
