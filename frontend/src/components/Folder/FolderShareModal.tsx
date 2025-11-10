import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useShareFolder } from '../../hooks/Folder/useShareFolder';
import ShareGrantTab from '../report/ShareGrantTab';
import FolderPermissionListTab from './FolderPermissionListTab';
import { useFolderPermissions } from '../../hooks/Folder/useFolderPermissions';
import { useToast } from '../../hooks/common/useToast';

interface FolderShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  folderId: number | string | null;
  onShared?: () => void;
}

const FolderShareModal = ({
  isOpen,
  onClose,
  folderId,
  onShared,
}: FolderShareModalProps) => {
  const [activeTab, setActiveTab] = useState<'grant' | 'list'>('grant');
  const { share, isSharing } = useShareFolder();
  const { permissions, isLoading, error, fetch, update, remove } =
    useFolderPermissions();
  const { showSuccess, showWarning } = useToast();

  // 모달 열릴 때 기본 탭으로 리셋
  useEffect(() => {
    if (isOpen) setActiveTab('grant');
  }, [isOpen]);

  // 목록 탭일 때만 권한 조회
  useEffect(() => {
    if (!isOpen) return;
    if (activeTab === 'list' && folderId !== null && folderId !== undefined) {
      fetch(folderId);
    }
  }, [activeTab, isOpen, folderId, fetch]);

  if (!isOpen || folderId === null || folderId === undefined) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center'>
      <div className='absolute inset-0 bg-black/30' onClick={onClose} />

      <div className='relative z-10 w-full max-w-md rounded-lg bg-white p-6 shadow-xl'>
        <h3 className='text-lg font-semibold'>폴더 공유</h3>
        <button
          type='button'
          onClick={onClose}
          aria-label='닫기'
          className='absolute right-4 top-4 rounded-md p-1 text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500'
        >
          <X className='h-5 w-5' />
        </button>

        <div className='mt-4 border-b'>
          <nav className='-mb-px flex gap-4'>
            <button
              className={`px-3 pb-2 text-sm ${
                activeTab === 'grant'
                  ? 'border-b-2 border-blue-600 font-medium text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('grant')}
            >
              권한 부여
            </button>
            <button
              className={`px-3 pb-2 text-sm ${
                activeTab === 'list'
                  ? 'border-b-2 border-blue-600 font-medium text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('list')}
            >
              권한 수정
            </button>
          </nav>
        </div>

        <div className='mt-4 min-h-56'>
          {activeTab === 'grant' && (
            <ShareGrantTab
              submitting={isSharing}
              onSubmit={async ({ email, permission }) => {
                try {
                  await share(Number(folderId), { email, permission });
                  showSuccess('공유가 완료되었습니다.');
                  onShared?.();
                  onClose();
                } catch (e: any) {
                  const msg =
                    e?.response?.data?.message ||
                    e?.message ||
                    '폴더 공유에 실패했습니다.';
                  showWarning(msg);
                }
              }}
            />
          )}

          {activeTab === 'list' && (
            <FolderPermissionListTab
              items={permissions}
              loading={isLoading}
              error={error}
              onChangePermission={async (_userId, email, permission) => {
                try {
                  await update(Number(folderId), email, permission);
                } catch (e: any) {
                  const msg =
                    e?.response?.data?.message ||
                    e?.message ||
                    '권한 변경에 실패했습니다.';
                  showWarning(msg);
                }
              }}
              onDeletePermission={async (userId) => {
                try {
                  await remove(Number(folderId), userId);
                  showSuccess('권한을 삭제했습니다.');
                } catch (e: any) {
                  const msg =
                    e?.response?.data?.message ||
                    e?.message ||
                    '권한 삭제에 실패했습니다.';
                  showWarning(msg);
                }
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default FolderShareModal;
