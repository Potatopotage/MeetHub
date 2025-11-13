import { SquareChartGantt, MessageSquare, Contact, X } from 'lucide-react';
import ParticipantsPanel from './ParticipantsPanel';
import ChatPanel from './ChatPanel';
import SummaryPanel from './SummaryPanel';
import { useMeetingStore } from '../../store/useMeetingStore';

export default function Sidebar() {
  const activeItem = useMeetingStore((s) => s.sidebarActiveItem);
  const isExpanded = useMeetingStore((s) => s.sidebarExpanded);
  const hideDefaultSidebar = useMeetingStore((s) => s.hideDefaultSidebar);
  const setStoreActiveItem = useMeetingStore((s) => s.setSidebarActiveItem);
  const setStoreExpanded = useMeetingStore((s) => s.setSidebarExpanded);
  const setHideDefaultSidebar = useMeetingStore((s) => s.setHideDefaultSidebar);

  const isChatActive = activeItem === 'chat';

  const menuItems = [
    { id: 'contact', icon: Contact, label: '참가자' },
    { id: 'chat', icon: MessageSquare, label: '채팅' },
    { id: 'summary', icon: SquareChartGantt, label: '회의록요약' },
  ];

  const handleClose = () => {
    setStoreExpanded(false);
    setStoreActiveItem('');
    setHideDefaultSidebar(false);
  };

  // 아이콘별 사이드바 내용 렌더링
  const renderSidebarContent = () => {
    switch (activeItem) {
      // 참가자 패널
      case 'contact':
        return <ParticipantsPanel />;
      // 채팅 패널
      case 'chat':
        return <ChatPanel />;
      // 요약 패널
      case 'summary':
        return <SummaryPanel />;
      default:
        return null;
    }
  };

  return (
    <>
      {/* hideDefaultSidebar가 true일 때 확장된 사이드바만 표시 */}
      {hideDefaultSidebar && isExpanded && (
        <>
          {/* 425px 이하: 전체 화면 모바일 레이아웃 - 채팅방 헤더바가 Meeting 헤더를 가림 */}
          <div className='fixed bottom-16 left-0 right-0 top-0 z-50 max-[425px]:block min-[426px]:hidden'>
            <div className='flex h-full w-full flex-col overflow-hidden bg-white shadow-lg'>
              {/* 사이드바 헤더바 - 높이 44px, primary-color 배경 */}
              <div className='flex h-11 flex-shrink-0 items-center justify-between bg-primary-color px-4'>
                <h2 className='flex items-center text-sm font-semibold text-white'>
                  {menuItems.find((item) => item.id === activeItem)?.label ||
                    '메뉴'}
                </h2>
                <button
                  onClick={handleClose}
                  className='flex h-8 w-8 items-center justify-center rounded-lg text-white hover:bg-gray-700'
                >
                  <X size={16} />
                </button>
              </div>

              {/* 사이드바 콘텐츠 영역 - 헤더바 아래부터 시작 */}
              <aside className='flex min-h-0 flex-1 flex-col gap-4 overflow-hidden px-4 pt-4'>
                <div
                  className={`${isChatActive ? 'min-h-0 flex-1' : 'scrollbar-hide min-h-0 flex-1 overflow-y-auto'}`}
                >
                  {renderSidebarContent()}
                </div>
              </aside>
            </div>
          </div>

          {/* 425px 이상: 기존 사이드바 레이아웃 - 채팅방 헤더바가 Meeting 헤더를 가림 */}
          <div className='absolute right-0 top-0 z-50 h-full max-[425px]:hidden min-[426px]:block'>
            {/* 사이드바 컨테이너 - 헤더바(44px) + 콘텐츠 영역까지 포함 */}
            <div className='absolute bottom-16 right-0 top-0 z-50 flex w-80 translate-x-0 flex-col overflow-hidden rounded-t-lg bg-white shadow-lg transition-all duration-300 ease-in-out'>
              {/* 사이드바 헤더바 - 높이 44px, primary-color 배경 */}
              <div className='flex h-11 flex-shrink-0 items-center justify-between bg-primary-color px-4'>
                <h2 className='flex items-center text-sm font-semibold text-white'>
                  {menuItems.find((item) => item.id === activeItem)?.label ||
                    '메뉴'}
                </h2>
                <button
                  onClick={handleClose}
                  className='flex h-8 w-8 items-center justify-center rounded-lg text-white hover:bg-gray-700'
                >
                  <X size={16} />
                </button>
              </div>

              {/* 사이드바 콘텐츠 영역 - 헤더바 아래부터 시작 */}
              <aside className='flex min-h-0 flex-1 flex-col gap-4 overflow-hidden px-4 pt-4'>
                <div
                  className={`${isChatActive ? 'min-h-0 flex-1' : 'scrollbar-hide min-h-0 flex-1 overflow-y-auto'}`}
                >
                  {renderSidebarContent()}
                </div>
              </aside>
            </div>
          </div>
        </>
      )}
    </>
  );
}
