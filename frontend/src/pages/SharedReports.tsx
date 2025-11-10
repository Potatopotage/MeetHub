import MainLayout from '../layout/common/MainLayout';
import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  useSharedFolderList,
  useSharedReportList,
} from '../hooks/Folder/useSharedReports';
import type { SharedFolder } from '../types/sharedReport';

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
        <section className='flex-1 bg-white p-6'>
          <div className='mb-2 flex items-center justify-between px-2'>
            <div className='flex items-center gap-3'>
              <h1 className='text-2xl font-semibold'>공유 회의 목록</h1>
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
          <hr className='mb-2 border-gray-300' />

          <SharedContent tab={tab} />
        </section>
      </div>
    </MainLayout>
  );
};

export default SharedReports;

// 내부 렌더링 컴포넌트: 공유 폴더/파일 섹션
const SharedContent = ({ tab }: { tab: 'all' | 'folders' | 'files' }) => {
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
          className='flex h-14 items-center pr-3'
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
          <div
            className='flex h-9 w-9 items-center justify-center text-gray-600'
            aria-hidden
          >
            <svg className='h-7 w-7' viewBox='0 0 20 20' fill='currentColor'>
              <path d='M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z' />
            </svg>
          </div>
          <span className='ml-2 flex-1 truncate font-medium'>
            {folder.name || '이름 없음'}
          </span>
          <PermissionBadge perm={folder.permission as string} />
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
  }: {
    id: number;
    name: string;
    depth: number;
    right?: React.ReactNode;
    onClick: (id: number) => void;
  }) => {
    const clamped = Math.max(0, Math.min(depth, 7));
    return (
      <li
        className='flex h-14 items-center justify-between rounded pr-3 hover:bg-gray-50'
        style={{ paddingLeft: clamped * 24 + 12 }}
      >
        <div
          onClick={() => onClick(id)}
          className='flex min-w-0 flex-1 cursor-pointer items-center'
        >
          {depth !== 0 && <span className='inline-block h-7 w-7' aria-hidden />}
          <div
            className='flex h-9 w-9 items-center justify-center text-gray-500'
            aria-hidden
          >
            <svg className='h-7 w-7' viewBox='0 0 20 20' fill='currentColor'>
              <path
                fillRule='evenodd'
                d='M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z'
                clipRule='evenodd'
              />
            </svg>
          </div>
          <span className='ml-3 truncate font-medium'>
            {name || '이름 없음'}
          </span>
        </div>
        {right}
      </li>
    );
  };

  if (loading) {
    return <div className='p-6 text-center text-gray-500'>불러오는 중...</div>;
  }

  if (!showFolders && !showFiles) {
    return (
      <div className='p-6 text-center text-gray-500'>
        공유받은 회의록이 없습니다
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
