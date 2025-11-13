import { useEffect, useRef, useState } from 'react';
import { MoreVertical } from 'lucide-react';
import { FormattedDate } from '../../utils/time';

interface FolderRowProps {
  id: number;
  name: string;
  level: number;
  isOpen: boolean;
  onToggle: () => void;
  onRename: (id: number, name: string) => void;
  onShare: (id: number) => void;
  onDelete: (id: number) => void;
  createdAt: string;
}

/**
 * FolderRow: 폴더 한 줄 UI (+ 컨텍스트 메뉴)
 * - 들여쓰기: level을 바탕으로 24px 간격
 * - 행 높이/아이콘 크기: FileList와 동일 스케일(h-14, 1.5x)
 */
export default function FolderRow({
  id,
  name,
  level,
  isOpen,
  onToggle,
  onRename,
  onShare,
  onDelete,
  createdAt,
}: FolderRowProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen((v) => !v);
  };

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  return (
    <div className='rounded-lg pl-2 pt-1'>
      <li
        className='flex h-12 items-center'
        style={{ paddingLeft: `${Math.max(0, Math.min(level - 1, 7)) * 24}px` }}
      >
        {/* 토글 버튼 */}
        <button
          onClick={onToggle}
          className='flex h-7 w-7 items-center justify-center hover:bg-gray-50'
          title='펼치기'
        >
          <svg
            className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-90' : ''}`}
            viewBox='0 0 20 20'
            fill='currentColor'
          >
            <path
              fillRule='evenodd'
              d='M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z'
              clipRule='evenodd'
            />
          </svg>
        </button>

        {/* 폴더 아이콘 */}
        <div
          className='flex h-6 w-6 items-center justify-center text-gray-500'
          aria-hidden
        >
          <svg className='h-6 w-6' viewBox='0 0 20 20' fill='currentColor'>
            <path d='M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z' />
          </svg>
        </div>

        {/* 폴더명 */}
        <span className='ml-3 flex-1 truncate font-medium'>
          {name || '이름 없음'}
        </span>
        <div className='hidden w-40 justify-start pr-4 text-sm text-gray-500 sm:flex'>
          <FormattedDate dateString={createdAt} />
        </div>
        {/* 컨텍스트 메뉴 */}
        <div className='relative' ref={menuRef}>
          <button
            onClick={toggleMenu}
            className='rounded p-1 text-gray-500 hover:bg-gray-100'
            title='폴더 옵션'
            draggable={false}
          >
            <MoreVertical size={16} />
          </button>

          {isMenuOpen && (
            <div className='absolute right-0 z-10 mt-2 w-40 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none'>
              <div className='py-1' role='menu' aria-orientation='vertical'>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onRename(id, name || '');
                  }}
                  className='block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100'
                  role='menuitem'
                >
                  이름 바꾸기
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onShare(id);
                  }}
                  className='block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100'
                  role='menuitem'
                >
                  공유
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onDelete(id);
                  }}
                  className='block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50'
                  role='menuitem'
                >
                  삭제
                </button>
              </div>
            </div>
          )}
        </div>
      </li>
    </div>
  );
}
