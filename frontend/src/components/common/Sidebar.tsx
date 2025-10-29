import { useState } from 'react';
import { useSignOut } from '../../hooks/auth/useSignOut';
import StartMeetingModal from '../meeting/StartMeetingModal';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { handleSignOut } = useSignOut();
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenStartModal = () => setIsStartModalOpen(true);
  const handleCloseStartModal = () => setIsStartModalOpen(false);
  const handleStartMeetingSubmit = async (_data: {
    name: string;
    password?: string;
  }) => {
    setIsSubmitting(true);
    try {
      setIsStartModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className='fixed inset-0 z-10 bg-black/50 lg:hidden'
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-16 z-20 flex h-[calc(100vh-4rem)] w-60 flex-shrink-0 flex-col border-r border-gray-300 bg-white transition-all duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:static lg:h-full lg:translate-x-0`}
      >
        <div className='flex-1 overflow-y-auto p-4'>
          <div>
            <p
              className={`mb-4 text-center text-lg font-bold ${
                isOpen ? 'block' : 'hidden'
              } lg:block`}
            >
              000 님 환영합니다
            </p>

            <button
              onClick={handleOpenStartModal}
              className={`${
                isOpen ? 'block' : 'hidden'
              } h-10 w-full rounded bg-black font-medium text-white transition-colors hover:bg-gray-800 lg:block`}
            >
              회의시작하기
            </button>
          </div>
        </div>

        <div className='space-y-2 border-t border-gray-300 p-4 text-sm'>
          <button
            className={`flex w-full items-center justify-start rounded p-2 text-left hover:bg-gray-50`}
          >
            <span className={`${isOpen ? 'inline' : 'hidden'} lg:inline`}>
              회원정보 수정
            </span>
          </button>

          <button
            onClick={handleSignOut}
            className={`flex w-full items-center justify-start rounded p-2 text-left hover:bg-gray-50`}
          >
            <span className={`${isOpen ? 'inline' : 'hidden'} lg:inline`}>
              로그아웃
            </span>
          </button>
        </div>
      </aside>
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
