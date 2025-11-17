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
import TutorialModal from './TutorialModal';

interface ParticipantControlBarProps {
  captionsOn: boolean;
  onToggleCaptions: () => void;

  recordButtonRef?: React.Ref<HTMLButtonElement>;
  screenShareButtonRef?: React.Ref<HTMLButtonElement>;
  captionButtonRef?: React.Ref<HTMLButtonElement>;
  summaryButtonRef?: React.Ref<HTMLButtonElement>;
  participantButtonRef?: React.Ref<HTMLButtonElement>;
  chattingButtonRef?: React.Ref<HTMLButtonElement>;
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
  }) => {
    const room = useRoomContext();
    //사용자 마이크 상태관리
    const [isMuted, setIsMuted] = useState(false);
    // 드롭다운 메뉴 상태관리
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const micButtonRef = useRef<HTMLButtonElement>(null);

    // 회의 나가기 모달 상태관리
    const [showLeaveModal, setShowLeaveModal] = useState(false);
    // 툴팁 상태 관리
    const [showSummaryTooltip, setShowSummaryTooltip] = useState(false);

    const navigate = useNavigate();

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

    // 드롭다운 외부 클릭 감지
    useEffect(() => {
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
    }, [isDropdownOpen]);

    useEffect(() => {
      if (isDropdownOpen && buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        setDropdownPosition({
          top: rect.top - 8, // 버튼 위 8px
          right: window.innerWidth - rect.right,
        });
      } else {
        setDropdownPosition(null);
      }
    }, [isDropdownOpen]);

    const { buttonProps: rawButtonProps } = useDisconnectButton({
      stopTracks: true,
    });

    // 공유할 room id 스토에서 꺼내오기
    const storedRoomId = useMeetingStore((s) => s.roomId);
    const setSidebarActiveItem = useMeetingStore((s) => s.setSidebarActiveItem);
    const setHideDefaultSidebar = useMeetingStore(
      (s) => s.setHideDefaultSidebar
    );
    const sidebarActiveItem = useMeetingStore((s) => s.sidebarActiveItem);
    const { showSuccess, showError } = useToast();
    // 방 나가기 관련 훅
    const { leave } = useLeaveMeeting();

    const {
      onClick: livekitOnClick,
      stopTracks,
      ...disconnectProps
    } = rawButtonProps;

    const clear = useMeetingStore((s) => s.clear);

    // 드롭다운 위치 계산
    const [dropdownPosition, setDropdownPosition] = useState<{
      top: number;
      right: number;
    } | null>(null);

    useEffect(() => {
      if (isDropdownOpen && buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        setDropdownPosition({
          top: rect.top - 8,
          right: window.innerWidth - rect.right,
        });
      } else {
        setDropdownPosition(null);
      }
    }, [isDropdownOpen]);

    const handleLeaveClick = () => {
      setShowLeaveModal(true);
    };

    const handleLeaveConfirm = async () => {
      try {
        // 백엔드 API 호출
        if (storedRoomId) {
          await leave({ roomId: storedRoomId });
        }
        // LiveKit 연결 종료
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

    // TutorialModal 상태 및 스텝 구성
    const [showTutorial, setShowTutorial] = useState(false);
    const [tutorialSteps, setTutorialSteps] = useState<
      Array<{ title: string; content: string; highlightStyle: React.CSSProperties }>
    >([]);
    const [tutorialStepIdx, setTutorialStepIdx] = useState(0);

    const getRectStyle = (el: HTMLElement | null | undefined): React.CSSProperties | null => {
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      // 요소가 화면에 보이지 않거나 크기가 0이면 null 반환
      if (rect.width === 0 || rect.height === 0) return null;
      return {
        position: 'absolute',
        top: rect.top + window.scrollY - 10,
        left: rect.left + window.scrollX - 10,
        width: rect.width + 20,
        height: rect.height + 20,
        borderRadius: '5px',
        border: '2px solid rgba(51, 126, 254, 0.5)',
        pointerEvents: 'none',
      };
    };

    const computeTutorialSteps = () => {
      const steps: Array<{ title: string; content: string; highlightStyle: React.CSSProperties }> = [];
      const captionStyle = getRectStyle((captionButtonRef as React.RefObject<HTMLButtonElement> | undefined)?.current as HTMLElement);
      if (captionStyle) {
        steps.push({
          title: '실시간 자막',
          content: '회의 음성을 자동으로 받아 자막을 표시합니다.',
          highlightStyle: captionStyle,
        });
      }
      const micStyle = getRectStyle(micButtonRef.current);
      if (micStyle) {
        steps.push({
          title: '마이크',
          content: '마이크를 켜거나 끌 수 있습니다.',
          highlightStyle: micStyle,
        });
      }
      const summaryStyle = getRectStyle((summaryButtonRef as React.RefObject<HTMLButtonElement> | undefined)?.current as HTMLElement);
      if (summaryStyle) {
        steps.push({
          title: '요약',
          content: '회의 내용을 정기적으로 요약해 보여줍니다.',
          highlightStyle: summaryStyle,
        });
      }
      const participantStyle = getRectStyle((participantButtonRef as React.RefObject<HTMLButtonElement> | undefined)?.current as HTMLElement);
      if (participantStyle) {
        steps.push({
          title: '참가자',
          content: '참가자 목록을 확인합니다.',
          highlightStyle: participantStyle,
        });
      }
      const chatStyle = getRectStyle((chattingButtonRef as React.RefObject<HTMLButtonElement> | undefined)?.current as HTMLElement);
      if (chatStyle) {
        steps.push({
          title: '채팅',
          content: '참가자들과 메시지를 주고받습니다.',
          highlightStyle: chatStyle,
        });
      }
      return steps;
    };

    const openTutorial = () => {
      const steps = computeTutorialSteps();
      // 마이크 설명이 없는 경우 강제로 추가
      const hasMicStep = steps.some(step => step.title === '마이크');
      if (!hasMicStep && micButtonRef.current) {
        const micStyle = getRectStyle(micButtonRef.current);
        if (micStyle) {
          // 자막 다음에 마이크 추가
          const captionIndex = steps.findIndex(step => step.title === '실시간 자막');
          if (captionIndex >= 0) {
            steps.splice(captionIndex + 1, 0, {
              title: '마이크',
              content: '마이크를 켜거나 끌 수 있습니다.',
              highlightStyle: micStyle,
            });
          } else {
            steps.unshift({
              title: '마이크',
              content: '마이크를 켜거나 끌 수 있습니다.',
              highlightStyle: micStyle,
            });
          }
        }
      }
      if (steps.length > 0) {
        setTutorialSteps(steps);
        setTutorialStepIdx(0);
        setShowTutorial(true);
      } else {
        showSuccess('안내할 요소를 찾지 못했습니다.');
      }
    };

    useEffect(() => {
      if (!showTutorial) return;
      const handleResize = () => {
        // 리사이즈 시 하이라이트 위치 재계산 (인덱스 유지)
        const steps = computeTutorialSteps();
        // 마이크 설명이 없는 경우 강제로 추가
        const hasMicStep = steps.some(step => step.title === '마이크');
        if (!hasMicStep && micButtonRef.current) {
          const micStyle = getRectStyle(micButtonRef.current);
          if (micStyle) {
            const captionIndex = steps.findIndex(step => step.title === '실시간 자막');
            if (captionIndex >= 0) {
              steps.splice(captionIndex + 1, 0, {
                title: '마이크',
                content: '마이크를 켜거나 끌 수 있습니다.',
                highlightStyle: micStyle,
              });
            } else {
              steps.unshift({
                title: '마이크',
                content: '마이크를 켜거나 끌 수 있습니다.',
                highlightStyle: micStyle,
              });
            }
          }
        }
        if (steps.length > 0) {
          setTutorialSteps(steps);
        }
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showTutorial]);

    return (
      <div className='bg-base-color2-light relative h-14 overflow-y-visible px-3 py-2 md:h-auto md:px-6'>
        <div className='mx-auto flex h-full max-w-6xl items-center'>
          <div className='flex w-full items-center justify-between gap-2'>
            <div className='flex flex-1 items-center justify-center space-x-1 overflow-x-auto overflow-y-visible py-2 md:space-x-4 md:py-2'>
              {/* 왼쪽 컨트롤 버튼들 */}
              <button
                ref={captionButtonRef}
                onClick={onToggleCaptions}
                aria-pressed={captionsOn}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 md:h-10 md:w-auto md:justify-start md:space-x-2 md:px-4 ${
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
                <span className='hidden text-sm font-medium text-white md:inline'>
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

              {/* 더보기 메뉴 버튼*/}
              <div className='relative'>
                <button
                  ref={buttonRef}
                  className='bg-base-color2-light flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-gray-600 transition-all duration-300 hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)] md:h-10 md:w-10'
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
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
                      zIndex: 9999,
                      transform: 'translateY(-100%)',
                    }}
                  >
                    <button
                      onClick={() => {
                        if (storedRoomId) {
                          navigator.clipboard
                            .writeText(storedRoomId)
                            .then(() => {
                              showSuccess('ID가 복사되었습니다!');
                            });
                        }
                        setIsDropdownOpen(false);
                      }}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700'
                    >
                      <Share2 className='h-4 w-4 flex-shrink-0' />
                      <span>회의 ID 복사</span>
                    </button>
                    <button
                      onClick={() => {
                        openTutorial();
                        setIsDropdownOpen(false);
                      }}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700'
                    >
                      <Info className='h-4 w-4 flex-shrink-0' />
                      <span>도움말</span>
                    </button>

                    {/* 모바일에서만 표시되는 참가자 버튼 */}
                    <button
                      onClick={() => {
                        if (sidebarActiveItem === 'contact') {
                          setSidebarActiveItem('');
                          setHideDefaultSidebar(false);
                        } else {
                          setSidebarActiveItem('contact');
                          setHideDefaultSidebar(true);
                        }
                        setIsDropdownOpen(false);
                      }}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700 max-[425px]:flex md:hidden'
                    >
                      <UsersRound className='h-4 w-4 flex-shrink-0' />
                      <span>참가자</span>
                    </button>
                    {/* 모바일에서만 표시되는 채팅 버튼 */}
                    <button
                      onClick={() => {
                        if (sidebarActiveItem === 'chat') {
                          setSidebarActiveItem('');
                          setHideDefaultSidebar(false);
                        } else {
                          setSidebarActiveItem('chat');
                          setHideDefaultSidebar(true);
                        }
                        setIsDropdownOpen(false);
                      }}
                      className='flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-gray-700 max-[425px]:flex md:hidden'
                    >
                      <MessageSquareText className='h-4 w-4 flex-shrink-0' />
                      <span>채팅</span>
                    </button>
                  </div>,
                  document.body
                )}
              {/* 회의 화면 종료 버튼*/}
              <button
                {...disconnectProps}
                onClick={handleLeaveClick}
                className='flex h-9 w-9 items-center justify-center rounded-full bg-red-600 transition-colors hover:bg-red-700 md:h-10 md:w-10'
              >
                <X className='h-4 w-4 flex-shrink-0 text-white md:h-5 md:w-5' />
              </button>
            </div>

            {/* 오른쪽 정렬 - 참가자, 채팅 버튼 (모바일에서 숨김) */}
            <div className='absolute right-2.5 hidden items-center gap-2 max-[425px]:hidden md:flex'>
              {/* 요약 버튼 */}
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
                }}
                className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-gray-600 transition-all duration-300 hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)] md:h-10 md:w-10 ${
                  sidebarActiveItem === 'summary'
                    ? 'bg-base-color2-light'
                    : 'bg-base-color2-light'
                }`}
                onMouseEnter={() => setShowSummaryTooltip(true)}
                onMouseLeave={() => setShowSummaryTooltip(false)}
              >
                <BotMessageSquare className='h-4 w-4 flex-shrink-0 text-white md:h-5 md:w-5' />
              </button>
              {/* 참가자 버튼 */}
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
                }}
                className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-gray-600 transition-all duration-300 hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)] md:h-10 md:w-10 ${
                  sidebarActiveItem === 'contact'
                    ? 'bg-base-color2-light'
                    : 'bg-base-color2-light'
                }`}
              >
                <UsersRound className='h-4 w-4 text-white md:h-5 md:w-5' />
              </button>

              {/* 채팅 버튼 */}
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
                }}
                className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-gray-600 transition-all duration-300 hover:shadow-[0_0_8px_rgba(255,255,255,0.2),0_0_15px_rgba(255,255,255,0.15)] md:h-10 md:w-10 ${
                  sidebarActiveItem === 'chat'
                    ? 'bg-base-color2-light'
                    : 'bg-base-color2-light'
                }`}
              >
                <MessageSquareText className='h-4 w-4 text-white md:h-5 md:w-5' />
              </button>

              {showSummaryTooltip && (
                <div className="absolute left-[40%] top-[-0.75rem] z-10 w-48 -translate-x-full -translate-y-full transform rounded-lg bg-gray-800 p-2 text-xs text-white shadow-lg before:absolute before:left-1/2 before:top-full before:-translate-x-1/2 before:border-4 before:border-transparent before:border-t-gray-800 before:content-['']">
                  회의 내용을 5분마다 요약해줍니다.
                </div>
              )}
            </div>
          </div>
        </div>
        {/* 회의 나가기 확인 모달 */}
        <LeaveMeetingModal
          isOpen={showLeaveModal}
          onClose={handleLeaveCancel}
          onConfirm={handleLeaveConfirm}
        />
        {showTutorial && tutorialSteps.length > 0 && (
          <TutorialModal
            steps={tutorialSteps}
            currentStep={tutorialStepIdx}
            onNext={() => {
              if (tutorialStepIdx < tutorialSteps.length - 1) {
                setTutorialStepIdx((idx) => idx + 1);
              } else {
                setShowTutorial(false);
              }
            }}
            onPrev={() => {
              setTutorialStepIdx((idx) => Math.max(0, idx - 1));
            }}
            onSkip={() => {
              setShowTutorial(false);
            }}
          />
        )}
      </div>
    );
  }
);

export default ParticipantControlBar;
