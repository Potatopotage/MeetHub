import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../../components/common/Header';
import Sidebar from '../../components/common/Sidebar';

interface MainLayoutProps {
  readonly children: React.ReactNode;
}

/**
 * MainLayout : 헤더와 사이드바를 포함하는 레이아웃
 * - Sidebar : 반응형으로 lg 이하일 경우 헤더를 통해 접근 가능
 * - 회의록 상세 페이지에서는 오버레이 모드로 동작
 */
function MainLayout({ children }: MainLayoutProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDesktopOpen, setIsDesktopOpen] = useState(false);
  const location = useLocation();

  // 회의록 상세 페이지인지 확인 (/reports/로 시작)
  const isReportDetailPage = /^\/reports\/.+/.test(location.pathname);

  // 오버레이 모드: 회의록 상세 페이지에서 데스크톱에서도 오버레이로 표시
  const isOverlayMode = isReportDetailPage;
  const isOpen = isOverlayMode ? isMobileOpen || isDesktopOpen : isMobileOpen;
  const setIsOpen = isOverlayMode
    ? (open: boolean) => {
        setIsMobileOpen(open);
        setIsDesktopOpen(open);
      }
    : setIsMobileOpen;

  return (
    <div className='flex h-screen flex-col bg-gray-100'>
      <div className='hidden flex-shrink-0 max-[768px]:block'>
        <Header onMenuClick={() => setIsOpen(true)} />
      </div>

      <div className='flex flex-1 overflow-hidden bg-white'>
        {isOverlayMode && (
          <div
            className={`hidden h-screen w-12 flex-shrink-0 min-[769px]:flex ${isOpen ? '' : 'border-r border-gray-300 bg-dark-background'}`}
          >
            {!isOpen && (
              <Sidebar
                isOpen={false}
                onClose={() => setIsOpen(false)}
                overlayMode={isOverlayMode}
                onToggle={() => setIsDesktopOpen(true)}
              />
            )}
          </div>
        )}

        {(!isOverlayMode || (isOverlayMode && isOpen)) && (
          <Sidebar
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            overlayMode={isOverlayMode}
            onToggle={() => setIsDesktopOpen(true)}
          />
        )}

        <main className='flex-1 overflow-y-auto'>
          <div className='h-full w-full'>{children}</div>
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
