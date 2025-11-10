import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useShareReport } from '../../hooks/report/useShareReport';
import ShareGrantTab from './ShareGrantTab';
import SharePermissionListTab from './SharePermissionListTab';

interface ShareReportModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit?: (payload: {
    email: string;
    permission: 'VIEWER' | 'EDITOR';
  }) => void;
  submitting?: boolean;
  reportId?: string;
}

const ShareReportModal = ({
  open,
  onClose,
  onSubmit,
  submitting,
  reportId,
}: ShareReportModalProps) => {
  const [activeTab, setActiveTab] = useState<'grant' | 'list'>('grant');

  const {
    permissions,
    isLoadingPermissions,
    permissionsError,
    fetchPermissions,
    updatePermission,
    removePermission,
  } = useShareReport();

  useEffect(() => {
    if (open && activeTab === 'list' && reportId) {
      fetchPermissions(reportId);
    }
  }, [open, activeTab, reportId]);

  // 모달 열릴 때 기본 탭으로 이동
  useEffect(() => {
    if (open) setActiveTab('grant');
  }, [open]);

  if (!open) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center'>
      <div className='absolute inset-0 bg-black/30' onClick={onClose} />

      <div className='relative z-10 w-full max-w-md rounded-lg bg-white p-6 shadow-xl'>
        <h3 className='text-lg font-semibold'>회의록 공유</h3>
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
              submitting={submitting}
              onSubmit={(p) => onSubmit?.(p)}
            />
          )}

          {activeTab === 'list' && (
            <SharePermissionListTab
              items={permissions}
              loading={isLoadingPermissions}
              error={permissionsError}
              onChangePermission={async (shareId, permission) => {
                if (!reportId) return;
                await updatePermission(reportId, shareId, permission);
              }}
              onDeletePermission={async (shareId) => {
                if (!reportId) return;
                await removePermission(reportId, shareId);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareReportModal;
