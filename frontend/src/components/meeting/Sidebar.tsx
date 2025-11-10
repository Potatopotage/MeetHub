import { useState, useRef, useEffect } from 'react';
import {
  SquareChartGantt,
  MessageSquare,
  Contact,
  X,
  Send,
} from 'lucide-react';
import ParticipantsPanel from './ParticipantsPanel';
import { useMeetingStore } from '../../store/useMeetingStore';

export default function Sidebar() {
  const activeItem = useMeetingStore((s) => s.sidebarActiveItem);
  const isExpanded = useMeetingStore((s) => s.sidebarExpanded);
  const hideDefaultSidebar = useMeetingStore((s) => s.hideDefaultSidebar);
  const setStoreActiveItem = useMeetingStore((s) => s.setSidebarActiveItem);
  const setStoreExpanded = useMeetingStore((s) => s.setSidebarExpanded);
  const setHideDefaultSidebar = useMeetingStore((s) => s.setHideDefaultSidebar);
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, sender: '김철수', text: '안녕하세요!', isMe: false },
    { id: 2, sender: '나', text: '네, 안녕하세요!', isMe: true },
  ]);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // 메시지가 추가될 때마다 스크롤을 맨 아래로 이동
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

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

  const handleSendMessage = () => {
    if (chatMessage.trim()) {
      // 새 메시지 추가
      const newMessage = {
        id: messages.length + 1,
        sender: '나',
        text: chatMessage,
        isMe: true,
      };
      setMessages([...messages, newMessage]);
      setChatMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  // 아이콘별 사이드바 내용 렌더링
  const renderSidebarContent = () => {
    switch (activeItem) {
      // 참가자 패널
      case 'contact':
        return <ParticipantsPanel />;
      case 'chat':
        return (
          <div className='flex h-full flex-col'>
            <div
              ref={chatContainerRef}
              className='scrollbar-hide flex-1 space-y-2 overflow-y-auto'
            >
              <div className='flex flex-col gap-2'>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-2 ${message.isMe ? 'justify-end' : ''}`}
                  >
                    {!message.isMe && (
                      <div className='flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-500 text-xs text-white'>
                        {message.sender.charAt(0)}
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg p-2 ${
                        message.isMe ? 'bg-blue-600' : 'bg-secondary-color'
                      }`}
                    >
                      <p className={`text-xs ${message.isMe ? 'text-white' : 'text-white'}`}>{message.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 채팅 입력창 */}
            <div className='flex gap-2 pt-4 pb-4'>
              <input
                type='text'
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder='메시지를 입력하세요...'
                className='flex-1 rounded-lg bg-base-color1 border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
              <button
                onClick={handleSendMessage}
                className='flex h-10 w-10 primary-color items-center justify-center rounded-lg bg-blue-600 transition-colors hover:bg-blue-700'
              >
                <Send size={16} className='text-white' />
              </button>
            </div>
          </div>
        );
      case 'summary':
        return (
          <div className='flex h-full flex-col space-y-2 overflow-y-auto'>
            <div className='space-y-3'>
              <div className='rounded-lg bg-gray-700 p-3'>
                <h3 className='mb-2 text-sm font-medium text-white'>
                  회의 내용
                </h3>
                <p className='text-xs text-gray-300'>
                  • 태안교육지원청 일반현황 논의
                </p>
                <p className='text-xs text-gray-300'>• 사업방향 확인</p>
                <p className='text-xs text-gray-300'>
                  • 2020-2035 타임라인 검토
                </p>
              </div>
              <div className='rounded-lg bg-gray-700 p-3'>
                <h3 className='mb-2 text-sm font-medium text-white'>참가자</h3>
                <p className='text-xs text-gray-300'>• 김철수 (발표자)</p>
                <p className='text-xs text-gray-300'>• 이영희 (참석자)</p>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* 호버 트리거 영역 - 화면 오른쪽 끝의 보이지 않는 영역 */}
      {!hideDefaultSidebar && isExpanded && (
        <div className='absolute bottom-16 right-16 top-9 z-50 flex w-80 translate-x-0 flex-col overflow-hidden rounded bg-base-color1 opacity-100 shadow-lg transition-all duration-300 ease-in-out'>
          {/* 사이드바 헤더바 - 높이 44px, primary-color 배경 */}
          <div className='flex h-11 flex-shrink-0 items-center justify-between bg-primary-color px-4'>
            <h2 className='flex items-center text-sm font-semibold text-white'>
              {menuItems.find((item) => item.id === activeItem)?.label || '메뉴'}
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
            <div className='scrollbar-hide min-h-0 flex-1 overflow-y-auto'>
              {renderSidebarContent()}
            </div>
          </aside>
        </div>
      )}

      {/* hideDefaultSidebar가 true일 때 확장된 사이드바만 표시 */}
      {hideDefaultSidebar && isExpanded && (
        <>
          {/* 425px 이하: 전체 화면 모바일 레이아웃 - 채팅방 헤더바가 Meeting 헤더를 가림 */}
          <div className='fixed top-0 bottom-16 left-0 right-0 z-50 max-[425px]:block min-[426px]:hidden'>
            <div className='flex h-full w-full flex-col overflow-hidden bg-base-color1 shadow-lg'>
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
                <div className='scrollbar-hide min-h-0 flex-1 overflow-y-auto'>
                  {renderSidebarContent()}
                </div>
              </aside>
            </div>
          </div>

          {/* 425px 이상: 기존 사이드바 레이아웃 - 채팅방 헤더바가 Meeting 헤더를 가림 */}
          <div className='absolute right-0 top-0 z-50 h-full max-[425px]:hidden min-[426px]:block'>
            {/* 사이드바 컨테이너 - 헤더바(44px) + 콘텐츠 영역까지 포함 */}
            <div className='absolute bottom-16 right-0 top-0 z-50 flex w-80 translate-x-0 flex-col overflow-hidden rounded-t-lg bg-base-color1 shadow-lg transition-all duration-300 ease-in-out'>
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
                <div className='scrollbar-hide min-h-0 flex-1 overflow-y-auto'>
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
