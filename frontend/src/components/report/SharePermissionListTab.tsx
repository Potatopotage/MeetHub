import { useState, useRef, useEffect } from 'react';

import { Check } from 'lucide-react';

import type { PermissionsResponse } from '../../types/report';

interface SharePermissionListTabProps {
  items: PermissionsResponse[];
  loading?: boolean;
  error?: string;
  onChangePermission: (
    shareId: number,
    permission: 'VIEWER' | 'EDITOR'
  ) => Promise<void> | void;
  onDeletePermission: (shareId: number) => Promise<void> | void;
}

const SharePermissionListTab = ({
  items,
  loading,
  error,
  onChangePermission,
  onDeletePermission,
}: SharePermissionListTabProps) => {
  // 한 번에 하나만 열리도록 현재 열린 항목의 id를 저장
  const [openPermissionId, setOpenPermissionId] = useState<string | null>(null);
  const activeMenuRef = useRef<HTMLDivElement | null>(null);

  // 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    if (openPermissionId === null) return;
    const onClick = (e: MouseEvent) => {
      if (!activeMenuRef.current) {
        setOpenPermissionId(null);
        return;
      }
      if (!activeMenuRef.current.contains(e.target as Node)) {
        setOpenPermissionId(null);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [openPermissionId]);

  return (
    <div className='mt-4'>
      {loading ? (
        <div className='p-6 text-center text-sm text-gray-500'>
          불러오는 중...
        </div>
      ) : error ? (
        <div className='p-6 text-center text-sm text-red-600'>{error}</div>
      ) : items.length === 0 ? (
        <div className='p-6 text-center text-sm text-gray-500'>
          공유자가 없습니다.
        </div>
      ) : (
        <ul className='divide-y divide-gray-100'>
          {items.map((p) => {
            const disabled = !p.id || p.isDirect === false;
            const openKey = p.id != null ? `d-${p.id}` : `i-${p.userId}`;
            const isOpen = openPermissionId === openKey;
            return (
              <li
                key={p.id ?? p.userId}
                className='flex items-center justify-between px-4 py-3'
              >
                <div className='flex items-center gap-3'>
                  <div>
                    <div className='text-sm font-medium text-gray-800'>
                      {p.userName ?? p.name ?? '사용자'}
                    </div>
                  </div>
                </div>
                <div>
                  {/* 항목별 권한 드롭다운: 버튼 클릭 시 해당 항목만 열림 */}
                  <div
                    ref={isOpen ? activeMenuRef : null}
                    className='relative inline-block text-left'
                  >
                    <button
                      type='button'
                      onClick={() => {
                        if (disabled) return;
                        setOpenPermissionId((current) =>
                          current === openKey ? null : openKey
                        );
                      }}
                      className='inline-flex w-44 items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60'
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
                    {isOpen && (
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
                              if (disabled || p.id == null) return;
                              // 현재와 다른 권한 선택시에만 API 호출
                              if (p.permission !== 'EDITOR') {
                                Promise.resolve(
                                  onChangePermission(p.id as number, 'EDITOR')
                                ).finally(() => setOpenPermissionId(null));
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
                          </button>{' '}
                          <button
                            type='button'
                            className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
                              p.permission === 'VIEWER'
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-700 hover:bg-gray-50'
                            }`}
                            onClick={() => {
                              if (disabled || p.id == null) return;
                              // 현재와 다른 권한 선택시에만 API 호출
                              if (p.permission !== 'VIEWER') {
                                Promise.resolve(
                                  onChangePermission(p.id as number, 'VIEWER')
                                ).finally(() => setOpenPermissionId(null));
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
                          {/* 구분선 */}
                          <div className='my-1 border-t border-gray-100' />
                          <button
                            type='button'
                            className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
                              disabled
                                ? 'cursor-not-allowed text-gray-400'
                                : 'text-red-600 hover:bg-red-50'
                            }`}
                            onClick={() => {
                              if (disabled || p.id == null) return;
                              // 삭제 후 드롭다운 닫기
                              Promise.resolve(
                                onDeletePermission(p.id as number)
                              ).finally(() => setOpenPermissionId(null));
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
      )}
    </div>
  );
};

export default SharePermissionListTab;
