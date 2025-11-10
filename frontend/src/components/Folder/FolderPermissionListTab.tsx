import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import type {
  FolderPermission,
  FolderPermissionLevel,
} from '../../types/Folder';

interface FolderPermissionListTabProps {
  items: FolderPermission[];
  loading?: boolean;
  error?: string;
  onChangePermission: (
    userId: number,
    email: string,
    permission: FolderPermissionLevel
  ) => Promise<void> | void;
  onDeletePermission: (userId: number) => Promise<void> | void;
}

export default function FolderPermissionListTab({
  items,
  loading,
  error,
  onChangePermission,
  onDeletePermission,
}: FolderPermissionListTabProps) {
  const [openUserId, setOpenUserId] = useState<number | null>(null);
  const activeMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (openUserId === null) return;
    const onClick = (e: MouseEvent) => {
      if (!activeMenuRef.current) {
        setOpenUserId(null);
        return;
      }
      if (!activeMenuRef.current.contains(e.target as Node)) {
        setOpenUserId(null);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [openUserId]);

  if (loading) {
    return (
      <div className='p-6 text-center text-sm text-gray-500'>
        불러오는 중...
      </div>
    );
  }

  if (error) {
    return <div className='p-6 text-center text-sm text-red-600'>{error}</div>;
  }

  if (!items || items.length === 0) {
    return (
      <div className='p-6 text-center text-sm text-gray-500'>
        공유자가 없습니다.
      </div>
    );
  }

  return (
    <ul className='divide-y divide-gray-100'>
      {items.map((p) => {
        const disabled = !p.isDirect;
        return (
          <li
            key={p.userId}
            className='flex items-center justify-between px-4 py-3'
          >
            <div className='flex items-center gap-3'>
              <div>
                <div className='text-sm font-medium text-gray-800'>
                  {p.name ?? '사용자'}
                </div>
              </div>
            </div>
            <div>
              <label className='mb-1 block text-sm font-medium text-gray-700'>
                권한
              </label>
              <div
                ref={openUserId === p.userId ? activeMenuRef : null}
                className='relative inline-block text-left'
              >
                <button
                  type='button'
                  onClick={() => {
                    if (disabled) return;
                    setOpenUserId((cur) =>
                      cur === p.userId ? null : p.userId
                    );
                  }}
                  className={`inline-flex w-44 items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium shadow-sm ${
                    disabled
                      ? 'cursor-not-allowed text-gray-400 opacity-60'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  disabled={disabled}
                >
                  {p.permission}
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    viewBox='0 0 20 20'
                    fill='currentColor'
                    className='ml-2 h-4 w-4'
                    aria-hidden='true'
                  >
                    <path
                      fillRule='evenodd'
                      d='M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.25 8.29a.75.75 0 01-.02-1.08z'
                      clipRule='evenodd'
                    />
                  </svg>
                </button>
                {openUserId === p.userId && (
                  <div className='absolute right-0 z-20 mt-2 w-52 origin-top-right rounded-md border border-gray-200 bg-white shadow-lg focus:outline-none'>
                    <div className='py-1'>
                      <button
                        type='button'
                        className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
                          p.permission === 'EDITOR'
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                        onClick={() => {
                          if (p.permission !== 'EDITOR') {
                            Promise.resolve(
                              onChangePermission(p.userId, p.email, 'EDITOR')
                            ).finally(() => setOpenUserId(null));
                          } else {
                            setOpenUserId(null);
                          }
                        }}
                      >
                        EDITOR
                        {p.permission === 'EDITOR' && (
                          <Check
                            className='ml-3 h-4 w-4 text-blue-600'
                            aria-hidden='true'
                          />
                        )}
                      </button>
                      <button
                        type='button'
                        className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
                          p.permission === 'VIEWER'
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                        onClick={() => {
                          if (p.permission !== 'VIEWER') {
                            Promise.resolve(
                              onChangePermission(p.userId, p.email, 'VIEWER')
                            ).finally(() => setOpenUserId(null));
                          } else {
                            setOpenUserId(null);
                          }
                        }}
                      >
                        VIEWER
                        {p.permission === 'VIEWER' && (
                          <Check
                            className='ml-3 h-4 w-4 text-blue-600'
                            aria-hidden='true'
                          />
                        )}
                      </button>
                      <div className='my-1 border-t border-gray-100' />
                      <button
                        type='button'
                        className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
                          disabled
                            ? 'cursor-not-allowed text-gray-400'
                            : 'text-red-600 hover:bg-red-50'
                        }`}
                        onClick={() => {
                          if (disabled) return;
                          Promise.resolve(onDeletePermission(p.userId)).finally(
                            () => setOpenUserId(null)
                          );
                        }}
                        disabled={disabled}
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
