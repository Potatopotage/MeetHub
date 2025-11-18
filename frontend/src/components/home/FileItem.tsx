import { MoreVertical } from 'lucide-react';
import { useRef, useState, useEffect, type ReactNode } from 'react';
import { FormattedDate } from '../../utils/time';

// 파일 깊이에 따른 마진
const DEPTH_CLASSES = [
  'ml-0',
  'ml-4',
  'ml-8',
  'ml-12',
  'ml-16',
  'ml-20',
  'ml-24',
  'ml-28',
] as const;

// 파일 타입 정의
interface FileItemProps {
  file: {
    id: number;
    name: string | null;
    createdAt: string;
    duration?: number;
  };
  handleFileClick: (fileId: number) => void;
  openFileEditModal: (fileId: number, name: string) => void;
  openFileMoveModal: (fileId: number) => void;
  openFileDeleteModal?: (fileId: number) => void;
  showWarning: (message: string) => void;
  depth: number;
  rightExtra?: ReactNode;
  showMenu?: boolean;
  renameOnly?: boolean;
  inlineExtra?: ReactNode;
}

const FileItem = ({
  file,
  handleFileClick,
  openFileEditModal,
  openFileMoveModal,
  openFileDeleteModal,
  depth,
  rightExtra,
  showMenu = true,
  renameOnly = false,
}: FileItemProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const maxIdx = DEPTH_CLASSES.length - 1;
  const clampedDepth = Math.max(0, Math.min(depth, maxIdx));

  // 메뉴 토글 함수
  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen((prev) => !prev);
  };

  // 메뉴 닫기 함수
  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  /**
   * 메뉴 외부 클릭 감지 로직 (FileItem 내부에 캡슐화)
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isMenuOpen &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        closeMenu();
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  if (!file || !file.id) return null;

  // duration이 0이면 미완성 회의록
  const isIncomplete =
    file.duration === 0 ||
    file.duration === null ||
    file.duration === undefined;
  // duration이 0이 아닐 때만 메뉴 표시
  const shouldShowMenu = showMenu && !isIncomplete;

  return (
    <div className='rounded-lg pt-1'>
      <li
        className={`flex h-12 items-center hover:bg-gray-50 ${isIncomplete ? 'opacity-50' : ''}`}
        style={{ paddingLeft: clampedDepth * 24 + 12 }}
      >
        <div
          onClick={() => handleFileClick(file.id)}
          className='flex min-w-0 flex-1 cursor-pointer items-center'
        >
          {depth !== 0 && <span className='inline-block h-6 w-6' aria-hidden />}

          {/* 파일 아이콘 */}
          <div
            className='flex h-6 w-6 items-center justify-center text-gray-500'
            aria-hidden
          >
            <svg className='h-6 w-6' viewBox='0 0 20 20' fill='currentColor'>
              <path
                fillRule='evenodd'
                d='M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z'
                clipRule='evenodd'
              />
            </svg>
          </div>
          <span className='ml-3 flex-1 truncate font-medium'>
            {file.name || '이름 없음'}
          </span>

          {!isIncomplete && (
            <div className='hidden w-40 items-center justify-start pr-4 text-sm text-gray-500 sm:flex'>
              {file.createdAt && <FormattedDate dateString={file.createdAt} />}
            </div>
          )}

          {/* 옵션 메뉴 */}
          <div className='relative' ref={menuRef}>
            {rightExtra}
            {shouldShowMenu && (
              <button
                onClick={toggleMenu}
                className='rounded p-1 text-gray-500 hover:bg-gray-100'
                title='파일 옵션'
                draggable={false}
              >
                <MoreVertical size={16} />
              </button>
            )}

            {shouldShowMenu && isMenuOpen && (
              <div className='absolute right-0 z-10 mt-2 w-40 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none'>
                <div className='py-1' role='menu' aria-orientation='vertical'>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      closeMenu();
                      if (file.id && openFileEditModal) {
                        openFileEditModal(file.id, file.name || '');
                      }
                    }}
                    className='block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100'
                    role='menuitem'
                  >
                    이름 변경
                  </button>
                  {!renameOnly && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          closeMenu();
                          if (file.id && openFileMoveModal) {
                            openFileMoveModal(file.id);
                          }
                        }}
                        className='block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100'
                        role='menuitem'
                      >
                        위치 이동
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          closeMenu();
                          if (file.id && openFileDeleteModal) {
                            openFileDeleteModal(file.id);
                          }
                        }}
                        className='block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50'
                        role='menuitem'
                      >
                        삭제
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </li>
    </div>
  );
};

export default FileItem;
