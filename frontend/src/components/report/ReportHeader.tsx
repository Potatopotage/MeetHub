import { useState } from 'react';
import { MoreVertical } from 'lucide-react';

interface ReportHeaderProps {
  title: string;
  date: string;
  duration: string;
  isReadOnly?: boolean;
  showShareAndDelete?: boolean;
  isSharing: boolean;
  onShareClick: () => void;
  isDeleting: boolean;
  onDeleteClick: () => void;
}

const ReportHeader = ({
  title,
  date,
  duration,
  isReadOnly = false,
  showShareAndDelete = true,
  isSharing,
  onShareClick,
  isDeleting,
  onDeleteClick,
}: ReportHeaderProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className='mb-6 flex items-start justify-between gap-3'>
      {/* 좌측: 제목/메타 */}
      <div className='min-w-0'>
        <h1 className='truncate text-2xl font-bold sm:text-3xl'>{title}</h1>
        <p className='mt-1 text-xs text-gray-500 sm:text-sm'>
          {date} • {duration}
        </p>
      </div>

      {/* 우측: 데스크탑 버튼 + 모바일 메뉴 */}
      <div className='relative flex items-center'>
        {/* 데스크탑(>= md): 기존 버튼 노출 */}
        <div className='hidden md:flex md:flex-col md:items-end md:gap-1'>
          {showShareAndDelete && !isReadOnly ? (
            <div className='flex flex-nowrap items-center gap-2'>
              <button
                onClick={onShareClick}
                disabled={isSharing || isDeleting}
                className='whitespace-nowrap rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50'
              >
                {isSharing ? '공유 중...' : '공유'}
              </button>

              <button
                onClick={onDeleteClick}
                disabled={isDeleting || isSharing}
                className='whitespace-nowrap rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 shadow-sm hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50'
              >
                {isDeleting ? '삭제 중...' : '삭제'}
              </button>
            </div>
          ) : null}

          {isReadOnly && (
            <span className='text-ls mt-8 text-gray-400'>
              편집 권한이 없습니다.
            </span>
          )}
        </div>

        {/* 모바일(< md): More 메뉴 */}
        <div className='md:hidden'>
          {showShareAndDelete && !isReadOnly ? (
            <>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label='더보기'
                className='rounded-md p-2 hover:bg-gray-100'
              >
                <MoreVertical className='h-5 w-5 text-gray-700' />
              </button>

              {menuOpen && (
                <div
                  className='absolute right-0 z-10 mt-2 w-36 overflow-hidden rounded-lg border bg-white shadow-lg'
                  role='menu'
                >
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onShareClick();
                    }}
                    disabled={isSharing || isDeleting}
                    className='block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50'
                    role='menuitem'
                  >
                    {isSharing ? '공유 중...' : '공유'}
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onDeleteClick();
                    }}
                    disabled={isDeleting || isSharing}
                    className='block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50'
                    role='menuitem'
                  >
                    {isDeleting ? '삭제 중...' : '삭제'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <span className='text-xs text-gray-400'>편집 권한이 없습니다.</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportHeader;
