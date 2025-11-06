import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { validateEmail } from '../../hooks/auth/useAuthValidation';

type Permission = 'VIEWER' | 'EDITOR';

interface ShareGrantTabProps {
  submitting?: boolean;
  onSubmit: (payload: { email: string; permission: Permission }) => void;
}

const ShareGrantTab = ({ submitting, onSubmit }: ShareGrantTabProps) => {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<Permission>('VIEWER');
  const [isPermissionMenuOpen, setIsPermissionMenuOpen] = useState(false);
  const permissionDropdownRef = useRef<HTMLDivElement | null>(null);

  const emailError = validateEmail(email);

  // 최초 마운트 시 입력 초기화:
  useEffect(() => {
    setEmail('');
    setPermission('VIEWER');
    setIsPermissionMenuOpen(false);
  }, []);

  // 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    if (!isPermissionMenuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!permissionDropdownRef.current) return;
      if (!permissionDropdownRef.current.contains(e.target as Node)) {
        setIsPermissionMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [isPermissionMenuOpen]);

  return (
    <>
      <div className='mt-4 space-y-4'>
        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            이메일
          </label>
          {/* 이메일 입력 및 간단한 유효성 표시 */}
          <input
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='user@example.com'
            className={`w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-600 ${
              emailError ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={submitting}
          />
          {emailError && (
            <p className='mt-1 text-xs text-red-600'>{emailError}</p>
          )}
        </div>

        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            권한
          </label>
          {/* 권한 선택 드롭다운: 현재 값 버튼 표시, 메뉴에서 선택 */}
          <div
            ref={permissionDropdownRef}
            className='relative inline-block text-left'
          >
            <button
              type='button'
              onClick={() => setIsPermissionMenuOpen((v) => !v)}
              disabled={submitting}
              className='inline-flex w-44 items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60'
            >
              {permission === 'EDITOR' ? 'EDITOR' : 'VIEWER'}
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
            {isPermissionMenuOpen && (
              <div className='absolute right-0 z-20 mt-2 w-52 origin-top-right rounded-md border border-gray-200 bg-white shadow-lg focus:outline-none'>
                <div className='py-1'>
                  <button
                    type='button'
                    className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
                      permission === 'EDITOR'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                    onClick={() => {
                      // 동일 권한을 다시 눌러도 닫힘 UX 유지
                      setPermission('EDITOR');
                      setIsPermissionMenuOpen(false);
                    }}
                  >
                    EDITOR
                    {permission === 'EDITOR' && (
                      <Check
                        className='ml-3 h-4 w-4 text-blue-600'
                        aria-hidden='true'
                      />
                    )}
                  </button>
                  <button
                    type='button'
                    className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
                      permission === 'VIEWER'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                    onClick={() => {
                      // 동일 권한을 다시 눌러도 닫힘 UX 유지
                      setPermission('VIEWER');
                      setIsPermissionMenuOpen(false);
                    }}
                  >
                    VIEWER
                    {permission === 'VIEWER' && (
                      <Check
                        className='ml-3 h-4 w-4 text-blue-600'
                        aria-hidden='true'
                      />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className='mt-6 flex justify-end gap-2'>
        {/* 제출 버튼 */}
        <button
          onClick={() => onSubmit({ email, permission })}
          className='rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-white disabled:hover:bg-gray-300'
          disabled={!email || !!emailError || submitting}
        >
          {submitting ? '공유 중...' : '공유'}
        </button>
      </div>
    </>
  );
};

export default ShareGrantTab;
