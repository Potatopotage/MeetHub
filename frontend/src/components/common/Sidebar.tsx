import { useEffect, useState } from 'react';
import { Folder, Share2, X, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { CircleUserRound, LogOut } from 'lucide-react';
import { useSignOut } from '../../hooks/auth/useSignOut';
import StartMeetingModal from '../home/StartMeetingModal';
import EnterMeetingModal from '../home/EnterMeetingModal';
import type { SidebarProps } from '../../types/sidebar';
function Sidebar({
  isOpen,
  onClose,
  overlayMode = false,
  onToggle,
}: SidebarProps) {
  const navigate = useNavigate();
  const { handleSignOut } = useSignOut();

  // 회의 생성 모달 관리
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 사용자 이름 표시를 위한 상태 및 동기화
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    const loadUserFromStorage = () => {
      try {
        const raw = localStorage.getItem('user');
        if (!raw) {
          setUserName('');
          return;
        }
        const parsed = JSON.parse(raw) as { name?: string };
        setUserName(parsed?.name ?? '');
      } catch {
        setUserName('');
      }
    };

    loadUserFromStorage();
    const handler = () => loadUserFromStorage();
    window.addEventListener('profileUpdated', handler as EventListener);
    return () =>
      window.removeEventListener('profileUpdated', handler as EventListener);
  }, []);

  const handleOpenStartModal = () => setIsStartModalOpen(true);
  const handleCloseStartModal = () => {
    setIsStartModalOpen(false);
    setIsSubmitting(false);
  };
  const handleStartMeetingSubmit = async () => {
    setIsSubmitting(true);
  };

  // 회의 입장 모달 관리
  const [isEnterModalOpen, setIsEnterModalOpen] = useState(false);
  const [isEnterSubmitting, setIsEnterSubmitting] = useState(false);

  const handleOpenEnterModal = () => setIsEnterModalOpen(true);
  const handleCloseEnterModal = () => setIsEnterModalOpen(false);
  const handleEnterMeetingSubmit = async () => {
    setIsEnterSubmitting(true);
    try {
      setIsEnterModalOpen(false);
    } finally {
      setIsEnterSubmitting(false);
    }
  };

  // 오버레이 모드일 때 스타일 결정
  const getSidebarClasses = () => {
    if (overlayMode) {
      if (isOpen) {
        // 열린 상태
        return `flex h-screen w-56 flex-shrink-0 flex-col border-r border-gray-300 bg-dark-background transition-transform duration-300 ease-out ${
          isOpen ? 'max-[768px]:translate-x-0' : 'max-[768px]:translate-x-full'
        } fixed left-0 top-0 z-30 h-full shadow-xl min-[769px]:left-0 max-[768px]:right-0 max-[768px]:left-auto max-[768px]:border-r-0 max-[768px]:bg-dark-background`;
      } else {
        return `flex h-screen w-full flex-shrink-0 flex-col items-center bg-dark-background min-[769px]:flex`;
      }
    } else {
      // 일반 모드: 기존 동작 유지
      return `flex h-screen w-56 flex-shrink-0 flex-col border-r border-gray-300 bg-dark-background transition-transform duration-300 ease-out ${
        isOpen ? 'max-[768px]:translate-x-0' : 'max-[768px]:translate-x-full'
      } max-[768px]:fixed max-[768px]:right-0 max-[768px]:top-0 max-[768px]:z-30 max-[768px]:h-full max-[768px]:border-r-0 max-[768px]:bg-dark-background max-[768px]:shadow-xl`;
    }
  };

  return (
    <>
      {/* 배경 오버레이: 오버레이 모드일 때는 데스크톱에서도, 일반 모드일 때는 모바일에서만 */}
      {isOpen && (
        <div
          className={`fixed inset-0 z-20 bg-black/50 ${
            overlayMode
              ? 'max-[768px]:block min-[769px]:block'
              : 'max-[768px]:block'
          }`}
          onClick={onClose}
        />
      )}
      <aside className={getSidebarClasses()}>
        {/* 오버레이 모드: 닫힌 상태일 때 왼쪽 얇은 박스 */}
        {overlayMode && !isOpen && onToggle && (
          <div className='flex h-full w-full flex-col items-center min-[769px]:flex'>
            {/* 햄버거 버튼 */}
            <button
              onClick={onToggle}
              className='mt-3 flex h-8 w-8 items-center justify-center rounded text-white'
              aria-label='메뉴 열기'
            >
              <Menu className='h-5 w-5' />
            </button>
          </div>
        )}

        {/* 사이드바 내용: 오버레이 모드이고 열렸을 때만, 또는 일반 모드일 때 */}
        {(!overlayMode || (overlayMode && isOpen)) && (
          <>
            {/* 닫기 버튼: 모바일일 때만 표시 (데스크톱 오버레이 모드에서는 X 버튼 제거) */}
            {isOpen && (
              <div className='flex items-center justify-end p-4 text-text-base-card max-[768px]:flex min-[769px]:hidden'>
                <button
                  onClick={onClose}
                  aria-label='사이드바 닫기'
                  className='rounded-full p-2 transition-colors hover:bg-white/10'
                >
                  <X className='h-5 w-5' />
                </button>
              </div>
            )}
            <div
              className={`flex-1 overflow-y-auto p-4 text-text-base-card ${overlayMode ? 'pt-4' : 'pt-4 max-[768px]:pt-0'}`}
            >
              {/* MeetHub 로고: 일반 모드 또는 오버레이 모드에서 열렸을 때 표시 (데스크톱에서만) */}
              <div className='-mx-4 mb-4 px-4 pb-3 max-[768px]:hidden'>
                <Link
                  to='/home'
                  className='transition-opacity hover:opacity-80'
                >
                  <h1 className='text-lg font-bold'>MeetHub</h1>
                </Link>
              </div>
              <div className='flex flex-row items-center'>
                <div
                  className={`${
                    isOpen ? 'flex' : overlayMode ? 'flex' : 'hidden'
                  } w-full flex-col gap-2 ${overlayMode ? '' : 'min-[769px]:flex'}`}
                >
                  {/* 텍스트: text-left 유지 */}
                  <p className='w-full whitespace-pre-line text-left text-lg font-medium'>
                    {userName
                      ? `${userName}님,\n환영합니다.`
                      : '로그인 후 이용해주세요.'}
                  </p>

                  {/* 버튼 그룹: 왼쪽 시작점 일치를 위해 justify-start로 변경 */}
                  <div className='flex w-full items-center justify-between'>
                    <button
                      onClick={handleOpenStartModal}
                      className='h-9 w-[46%] flex-shrink-0 rounded bg-primary-color text-center text-sm font-medium text-white transition-colors hover:bg-primary-color-hover'
                    >
                      회의 시작
                    </button>
                    <button
                      onClick={handleOpenEnterModal}
                      className='h-9 w-[46%] flex-shrink-0 rounded bg-primary-color text-center text-sm font-medium text-white transition-colors hover:bg-primary-color-hover'
                    >
                      회의 입장
                    </button>
                  </div>
                </div>
              </div>

              {/* 구분선 */}
              <div className='my-4 border-t border-white border-opacity-30' />

              {/* 내 회의 목록 / 공유 회의 목록 섹션 */}
              <div className='mt-4 space-y-1'>
                <button
                  onClick={() => {
                    navigate('/home');
                    onClose();
                  }}
                  className={`${isOpen || overlayMode ? 'flex' : 'hidden'} w-full items-center justify-start gap-2 rounded p-2 pl-2 text-left text-sm transition-all duration-200 hover:w-full hover:bg-primary-color/40 ${overlayMode ? '' : 'min-[769px]:flex'}`}
                >
                  <Folder className='h-4 w-4' />
                  <span>내 회의록</span>
                </button>

                <button
                  onClick={() => {
                    navigate('/sharedreports');
                    onClose();
                  }}
                  className={`${isOpen || overlayMode ? 'flex' : 'hidden'} w-full items-center justify-start gap-2 rounded p-2 pl-2 text-left text-sm transition-all duration-200 hover:w-full hover:bg-primary-color/40 ${overlayMode ? '' : 'min-[769px]:flex'}`}
                >
                  <Share2 className='h-4 w-4' />
                  <span>공유 받은 회의록</span>
                </button>
              </div>
            </div>
            <div
              className={`mt-4 space-y-2 p-4 text-sm text-text-base-card ${overlayMode ? 'bg-dark-background' : 'max-[768px]:bg-dark-background'}`}
            >
              <div className='my-4 border-t border-white border-opacity-30' />
              <button
                onClick={() => {
                  navigate('/userinfo');
                  onClose();
                }}
                className={`${isOpen || overlayMode ? 'flex' : 'hidden'} w-full items-center justify-start gap-2 rounded p-2 pl-2 text-left text-sm text-text-base-card transition-all duration-200 hover:w-full hover:bg-primary-color/40 ${overlayMode ? '' : 'min-[769px]:flex'}`}
              >
                <CircleUserRound className='h-4 w-4' />
                <span>회원정보 수정</span>
              </button>

              <button
                onClick={handleSignOut}
                className={`${isOpen || overlayMode ? 'flex' : 'hidden'} w-full items-center justify-start gap-2 rounded p-2 pl-2 text-left text-sm text-system-danger transition-all duration-200 hover:w-full hover:bg-primary-color/40 ${overlayMode ? '' : 'min-[769px]:flex'}`}
              >
                <LogOut
                  className='text-system-danger'
                  strokeWidth={3}
                  size={16}
                />
                <span>
                  <b>로그아웃</b>
                </span>
              </button>
            </div>
          </>
        )}
      </aside>

      <EnterMeetingModal
        isOpen={isEnterModalOpen}
        onClose={handleCloseEnterModal}
        onSubmit={handleEnterMeetingSubmit}
        isSubmitting={isEnterSubmitting}
      />
      <StartMeetingModal
        isOpen={isStartModalOpen}
        onClose={handleCloseStartModal}
        onSubmit={handleStartMeetingSubmit}
        isSubmitting={isSubmitting}
      />
    </>
  );
}

export default Sidebar;
