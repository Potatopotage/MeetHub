import React from 'react';
import Header from '../components/common/Header';

interface HeaderOnlyLayoutProps {
  readonly children: React.ReactNode;
  readonly centered?: boolean;
}

function HeaderOnlyLayout({
  children,
  centered = false,
}: HeaderOnlyLayoutProps) {
  return (
    <div className='flex h-screen flex-col bg-gray-100'>
      {/* Header: 높이만 지정 */}
      <header className='h-16 flex-shrink-0'>
        <Header />
      </header>

      {/* Main: 남은 공간을 모두 차지하고(flex-1) 스스로 스크롤 */}
      <main
        className={`flex-1 overflow-y-auto ${
          centered ? 'flex items-center justify-center' : ''
        }`}
      >
        <div className='h-full w-full'>{children}</div>
      </main>
    </div>
  );
}

export default HeaderOnlyLayout;
