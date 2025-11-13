import MainLayout from '../layout/common/MainLayout';
import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { SharedContent } from '../components/report/SharedContent';

const SharedReports = () => {
  const [tab, setTab] = useState<'all' | 'folders' | 'files'>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [mobileMenuOpen]);

  return (
    <MainLayout>
      <div className='flex h-full w-full'>
        <section className='flex-1 bg-gray-50 p-6'>
          <div className='mb-2 flex items-center justify-between px-2'>
            <div className='flex items-center gap-3'>
              <h1 className='text-xl font-semibold md:text-2xl'>
                공유 받은 회의록
              </h1>
              {/* 데스크톱 탭: sm 이상에서 표시 */}
              <div className='hidden items-center gap-1 sm:flex'>
                <button
                  onClick={() => setTab('all')}
                  className={`rounded px-2 py-1 text-sm ${tab === 'all' ? 'bg-slate-100 text-slate-800' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  전체
                </button>
                <button
                  onClick={() => setTab('folders')}
                  className={`rounded px-2 py-1 text-sm ${tab === 'folders' ? 'bg-slate-100 text-slate-800' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  폴더
                </button>
                <button
                  onClick={() => setTab('files')}
                  className={`rounded px-2 py-1 text-sm ${tab === 'files' ? 'bg-slate-100 text-slate-800' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  파일
                </button>
              </div>
            </div>
            {/* 모바일: 탭을 드롭다운으로 제공 */}
            <div className='relative sm:hidden' ref={menuRef}>
              <button
                type='button'
                aria-label='메뉴'
                onClick={() => setMobileMenuOpen((v) => !v)}
                className='inline-flex items-center justify-center rounded-md p-2 text-gray-600 hover:bg-gray-50'
              >
                <MoreHorizontal size={20} />
              </button>
              {mobileMenuOpen && (
                <div className='absolute right-0 z-20 mt-2 w-40 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg'>
                  <button
                    type='button'
                    onClick={() => {
                      setTab('all');
                      setMobileMenuOpen(false);
                    }}
                    className={`block w-full px-4 py-2 text-left text-sm ${tab === 'all' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'}`}
                  >
                    전체
                  </button>
                  <button
                    type='button'
                    onClick={() => {
                      setTab('folders');
                      setMobileMenuOpen(false);
                    }}
                    className={`block w-full px-4 py-2 text-left text-sm ${tab === 'folders' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'}`}
                  >
                    폴더
                  </button>
                  <button
                    type='button'
                    onClick={() => {
                      setTab('files');
                      setMobileMenuOpen(false);
                    }}
                    className={`block w-full px-4 py-2 text-left text-sm ${tab === 'files' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'}`}
                  >
                    파일
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className='mb-2 flex items-center text-sm font-semibold text-gray-500'>
            <div className='flex-1 pl-2'>이름</div>

            <div className='hidden w-40 cursor-pointer items-center justify-start pl-3 sm:flex'>
              생성 날짜
            </div>
            <div className='h-9 w-9 shrink-0'></div>
          </div>
          <hr className='mb-2 border-gray-300' />

          <SharedContent tab={tab} />
        </section>
      </div>
    </MainLayout>
  );
};

export default SharedReports;
