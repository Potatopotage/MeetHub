import { useNavigate } from 'react-router-dom';
import {
  useSharedFolderList,
  useSharedReportList,
} from '../../hooks/Folder/useSharedReports';
import { FileText, Loader2 } from 'lucide-react';
import type { SharedFolder } from '../../types/sharedReport';
import { FormattedDate } from '../../utils/time';

export const SharedContent = ({
  tab,
}: {
  tab: 'all' | 'folders' | 'files';
}) => {
  const navigate = useNavigate();

  const {
    folders = [],
    folderFiles = {},
    expandedFolders = {},
    isLoading: loadingFolders,
    toggleFolder,
    fetchFolderFiles,
  } = useSharedFolderList();

  const { reports = [], isLoading: loadingReports } = useSharedReportList();

  const loading = loadingFolders || loadingReports;
  const hasFolders = (folders?.length ?? 0) > 0;
  const hasReports = (reports?.length ?? 0) > 0;
  const showFolders = tab !== 'files' && hasFolders;
  const showFiles = tab !== 'folders' && hasReports;

  const handleFileClick = (fileId: number) => {
    if (!fileId || isNaN(fileId)) return;
    navigate(`/reports/${fileId}`);
  };

  // 트리 유틸
  const getChildFolders = (parentId: number | null) =>
    Array.isArray(folders)
      ? folders.filter((f) => f?.parentId === parentId)
      : [];

  const rootFolders = getChildFolders(null);

  const FolderRow = ({
    folder,
    level = 1,
  }: {
    folder: SharedFolder;
    level?: number;
  }) => {
    const filesLoaded = folderFiles?.[folder.id] !== undefined;
    const currentFiles = folderFiles?.[folder.id] ?? [];
    const children = getChildFolders(folder.id);
    const isExpanded = !!expandedFolders?.[folder.id];

    return (
      <div className='rounded-lg pl-2 pt-1'>
        <div
          className='flex h-12 items-center'
          style={{
            paddingLeft: `${Math.max(0, Math.min(level - 1, 7)) * 24}px`,
          }}
        >
          <button
            onClick={() => {
              try {
                if (toggleFolder) toggleFolder(folder.id);
                if (!filesLoaded) fetchFolderFiles(folder.id);
              } catch (e) {}
            }}
            className='flex h-7 w-7 items-center justify-center hover:bg-gray-50'
            title='펼치기'
          >
            <svg
              className={`h-5 w-5 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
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
          <span className='ml-3 flex-1 truncate font-medium'>
            {folder.name || '이름 없음'}
          </span>
          <div className='hidden w-40 items-center justify-start pl-5 text-sm text-gray-500 sm:flex'>
            {folder.createdAt && (
              <FormattedDate dateString={folder.createdAt} />
            )}
          </div>
          <div className='flex w-12 shrink-0 justify-end pr-4'>
            <PermissionBadge perm={folder.permission as string} />
          </div>
        </div>

        {isExpanded && (
          <div className='mt-1'>
            <ul className='space-y-1'>
              {children.map((child) => (
                <li key={child.id}>
                  <FolderRow folder={child} level={level + 1} />
                </li>
              ))}

              {filesLoaded &&
                Array.isArray(currentFiles) &&
                currentFiles.map((file) => (
                  <SharedFileRow
                    key={`shared-file-${file.id}`}
                    id={file.id}
                    name={file.name}
                    depth={level}
                    onClick={handleFileClick}
                    createdAt={file.createdAt}
                  />
                ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  // 공유 페이지 전용 파일 로우 (… 메뉴 제거)
  const SharedFileRow = ({
    id,
    name,
    depth,
    right,
    onClick,
    createdAt,
  }: {
    id: number;
    name: string;
    depth: number;
    right?: React.ReactNode;
    onClick: (id: number) => void;
    createdAt: string;
  }) => {
    const clamped = Math.max(0, Math.min(depth, 7));
    return (
      <li
        className='flex h-12 items-center hover:bg-gray-50'
        style={{ paddingLeft: clamped * 24 + 12 }}
      >
        <div
          onClick={() => onClick(id)}
          className='flex min-w-0 flex-1 cursor-pointer items-center'
        >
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
            {name || '이름 없음'}
          </span>
          <div className='hidden w-40 items-center justify-start pl-5 text-sm text-gray-500 sm:flex'>
            {createdAt && <FormattedDate dateString={createdAt} />}
          </div>
          <div className='flex w-12 shrink-0 justify-end pr-4'>{right}</div>
        </div>
      </li>
    );
  };

  if (loading) {
    return (
      <div className='flex flex-col items-center justify-center py-12 text-gray-500'>
        <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
      </div>
    );
  }

  if (!showFolders && !showFiles) {
    return (
      <div className='flex flex-col items-center justify-center rounded-lg py-16 text-center text-gray-500'>
        <FileText className='h-8 w-8 text-gray-400' />
        <p className='text-md mt-4 font-semibold'>
          공유받은 회의록이 없습니다.
        </p>
      </div>
    );
  }

  return (
    <div>
      {showFolders && (
        <section>
          <div className='mt-2'>
            <ul className='space-y-2'>
              {rootFolders.map((f) => (
                <li key={f.id}>
                  <FolderRow folder={f} level={1} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {showFiles && (
        <section>
          <ul className='mt-2 space-y-1'>
            {reports.map((r) => (
              <SharedFileRow
                key={`direct-shared-${r.id}`}
                id={r.id}
                name={r.name}
                depth={0}
                onClick={handleFileClick}
                right={<PermissionBadge perm={r.permission as string} />}
                createdAt={r.createdAt}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

const PermissionBadge = ({ perm }: { perm: string }) => {
  const isEditor = perm === 'EDITOR';
  const cls = isEditor
    ? 'border-blue-300 text-blue-600'
    : 'border-slate-300 text-slate-600';
  return (
    <span className={`ml-2 rounded border px-2 py-0.5 text-xs ${cls}`}>
      {perm}
    </span>
  );
};
