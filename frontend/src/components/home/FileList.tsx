import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFolderList } from '../../hooks/Folder/useListFolder';
import { useFolderMake } from '../../hooks/Folder/useCreateFolder';
import { useFolderMove } from '../../hooks/Folder/useFolderMove';
import { useDeleteFolder } from '../../hooks/Folder/useDeleteFolder';
import { useEditNameFolder } from '../../hooks/Folder/useEditNameFolder';
import { useToast } from '../../hooks/common/useToast';
import { useReportLoadingStore } from '../../store/useReportLoadingStore';
import CreateFolderModal from '../Folder/CreateFolderModal';
import EditFolderNameModal from '../Folder/EditFolderNameModal';
import EditFileNameModal from '../Folder/EditFileNameModal';
import RelocateFileModal from '../Folder/RelocateFileModal';
import DeleteFolderModal from '../Folder/DeleteFolderModal';
import FolderShareModal from '../Folder/FolderShareModal';
import {
  FolderPlus,
  Loader2,
  FileText,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import FileItem from './FileItem';
import FolderRow from './FolderRow';

type SortKey = 'time';

const SORT_OPTIONS: Record<SortKey, string[]> = {
  time: ['최신순', '오래된순'],
};

const DEFAULT_SORT_SELECTIONS: Record<SortKey, string> = {
  time: SORT_OPTIONS.time[0],
};

// 정렬 가능한 단일 아이템의 타입을 명시합니다.
interface SortableItem {
  id: number;
  name: string;
  createdAt: string;
  parentId?: number | null;
}

function FileList() {
  // 토스트 창
  const { showWarning } = useToast();

  // 폴더 목록 관리 훅 사용
  const {
    folders = [],
    folderFiles = {},
    expandedFolders = {},
    isLoading,
    loadFolders,
    toggleFolder,
    fetchFolderFiles,
  } = useFolderList();

  // 폴더 생성 관리 훅 사용
  const {
    newFolderName,
    isCreating,
    isModalOpen,
    handleCreateFolder,
    setNewFolderName,
    openCreateModal,
    closeCreateModal,
  } = useFolderMake(loadFolders);

  // 폴더/파일 이동 관리 훅 사용
  const {
    isMoving,
    targetFolderId,
    selectedFileId,
    handleMoveFile,
    setTargetFolderId,
    // openMoveModal,
    openFileMoveModal,
    closeMoveModal,
  } = useFolderMove(loadFolders);

  // 폴더 삭제 관리 훅 사용
  const {
    isDeleting,
    selectedFolderId: selectedDeleteFolderId,
    handleDeleteFolder,
    openDeleteModal,
    closeDeleteModal,
  } = useDeleteFolder(loadFolders);

  // 폴더/파일 이름 수정 관리 훅 사용
  const {
    isUpdating,
    isModalOpen: isEditModalOpen,
    newName,
    setNewName,
    selectedItemType,
    handleUpdateName,
    openFolderEditModal,
    openFileEditModal,
    closeEditModal,
  } = useEditNameFolder(loadFolders);

  // 페이지 네비게이션 훅
  const navigate = useNavigate();

  // 폴더 공유 모달
  const [shareFolderId, setShareFolderId] = useState<number | null>(null);
  const openShareModal = (folderId: number) => setShareFolderId(folderId);
  const closeShareModal = () => setShareFolderId(null);

  const [sortSelections, setSortSelections] = useState<Record<SortKey, string>>(
    () => ({ ...DEFAULT_SORT_SELECTIONS })
  );

  const handleSortChange = (key: SortKey, value: string) => {
    setSortSelections((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  /**
   * 파일(회의) 클릭 핸들러
   * 파일 ID를 검증하고 리포트 상세 페이지로 이동
   * @param fileId - 이동할 파일(회의)의 ID
   */
  const handleFileClick = (fileId: number) => {
    if (!fileId || isNaN(fileId)) {
      console.error('Invalid file ID:', fileId);
      return;
    }
    navigate(`/reports/${fileId}`);
  };

  /**
   * 최상위 폴더 찾기 (1단계 폴더)
   * parentId가 null인 폴더를 찾아 반환
   */
  const rootFolder = Array.isArray(folders)
    ? folders.find((folder) => folder?.parentId === null)
    : undefined;

  // 최상위 폴더의 파일 목록 조회
  useEffect(() => {
    if (rootFolder?.id && folderFiles[rootFolder.id] === undefined) {
      fetchFolderFiles(rootFolder.id);
    }
  }, [rootFolder?.id, folderFiles, fetchFolderFiles]);

  const rootFiles = rootFolder?.id ? folderFiles[rootFolder.id] || [] : [];

  // 회의록 생성 로딩 상태 관리
  const showLoading = useReportLoadingStore((s) => s.showLoading);
  const hideLoading = useReportLoadingStore((s) => s.hideLoading);

  // 전체 파일 중 duration = 0인 회의록이 하나라도 있으면 로딩 표시
  useEffect(() => {
    if (rootFiles.length === 0) {
      hideLoading();
      return;
    }

    // 전체 파일 중 duration = 0인 것이 하나라도 있는지 확인
    const hasIncompleteReport = rootFiles.some(
      (report) =>
        report.duration === 0 ||
        report.duration === null ||
        report.duration === undefined
    );

    if (hasIncompleteReport) {
      // duration = 0인 회의록이 하나라도 있으면 로딩 표시
      showLoading();
    } else {
      // 모든 회의록이 완료되었으면 로딩 숨김
      hideLoading();
    }
  }, [rootFiles]);

  // 현재 선택된 파일이 속한 폴더 ID를 찾아 모달에 전달 (선택지에서 제외)
  const currentFileFolderId: number | null = (() => {
    if (selectedFileId == null) return null;
    const entry = Object.entries(folderFiles).find(
      ([, files]) =>
        Array.isArray(files) && files.some((f: any) => f?.id === selectedFileId)
    );
    return entry ? Number(entry[0]) : null;
  })();

  /**
   * 2단계 폴더 목록 가져오기
   * 1단계 폴더(rootFolder)의 직접 자식 폴더들을 반환
   * @returns 2단계 폴더 배열
   */
  const getSecondLevelFolders = () => {
    if (!rootFolder || !rootFolder.id || !Array.isArray(folders)) return [];
    return folders.filter((folder) => folder?.parentId === rootFolder.id);
  };

  // 정렬 함수 정의
  const sortList = (list: SortableItem[]): SortableItem[] => {
    const sortKey = 'time';
    const selectedOption = sortSelections[sortKey];
    const isAscending = selectedOption === '오래된순';

    return [...list].sort((a, b) => {
      if (!a || !b) return 0;

      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      // 정렬 로직
      if (dateA < dateB) return isAscending ? -1 : 1;
      if (dateA > dateB) return isAscending ? 1 : -1;
      return 0;
    });
  };

  /**
   * 폴더 아이템 컴포넌트 (재귀적 렌더링)
   * 2단계, 3단계, 4단계 등 모든 레벨의 폴더를 재귀적으로 표시
   * @param folder - 표시할 폴더 객체
   * @param isFirstSecondLevel - 첫 번째 2단계 폴더인지 여부 (드래그앤드롭용)
   */
  const FolderItem = ({
    folder,
    level = 1,
  }: {
    folder: (typeof folders)[0];
    level?: number;
  }) => {
    // 폴더 유효성 검사
    if (!folder || !folder.id) {
      return null;
    }

    // 현재 폴더의 파일 목록이 로드되었는지 여부
    const filesLoaded = folderFiles?.[folder.id] !== undefined;
    // 현재 폴더의 파일 목록
    const currentFiles = folderFiles?.[folder.id];

    return (
      <div className='relative'>
        {/* 폴더 헤더 */}
        <FolderRow
          id={folder.id}
          name={folder.name || ''}
          level={level}
          isOpen={!!expandedFolders?.[folder.id]}
          createdAt={folder.createdAt}
          onToggle={() => {
            try {
              if (folder.id && toggleFolder) {
                toggleFolder(folder.id);
              }
            } catch (error) {
              console.error('Toggle folder error:', error);
            }
          }}
          onRename={(id, currentName) => {
            if (openFolderEditModal) openFolderEditModal(id, currentName);
          }}
          onShare={(id) => openShareModal(id)}
          onDelete={(id) => openDeleteModal(id)}
        />
        {/* 하위 파일 목록 (깊이 1 정책) */}
        {expandedFolders?.[folder.id] && (
          <div className='mt-1'>
            <ul className='space-y-1'>
              {/* 파일 목록 */}
              {filesLoaded &&
              Array.isArray(currentFiles) &&
              currentFiles.length > 0
                ? currentFiles.map((file) => {
                    if (!file || !file.id) return null;

                    return (
                      <FileItem
                        key={`root-file-${file.id}`}
                        file={file}
                        handleFileClick={handleFileClick}
                        openFileEditModal={openFileEditModal}
                        openFileMoveModal={openFileMoveModal}
                        showWarning={showWarning}
                        depth={level}
                      />
                    );
                  })
                : null}
            </ul>
          </div>
        )}
      </div>
    );
  };

  const sortedSecondLevelFolders = sortList(
    getSecondLevelFolders() as SortableItem[]
  );
  const sortedRootFiles = sortList(rootFiles);
  const isEmptyList =
    sortedSecondLevelFolders.length === 0 && rootFiles.length === 0;

  return (
    <section className='flex-1 bg-gray-50 p-6'>
      <div className='mb-2 flex items-center justify-between px-2'>
        {/* 제목 */}
        <div className='flex items-center gap-3'>
          <h1 className='text-xl font-semibold md:text-2xl'>내 회의록</h1>
        </div>
      </div>

      <div className='mb-2 flex items-center text-sm font-semibold text-gray-500'>
        <div className='flex-1 pl-2'>이름</div>

        <div
          className='hidden w-40 cursor-pointer items-center justify-start pl-3 sm:flex'
          onClick={() =>
            handleSortChange(
              'time',
              sortSelections.time === '최신순' ? '오래된순' : '최신순'
            )
          }
        >
          생성 날짜
          {sortSelections.time === '최신순' && (
            <ArrowDown
              size={15}
              strokeWidth={3}
              className='ml-1 text-primary-color'
              aria-label='내림차순 (최신순) 정렬됨'
            />
          )}
          {sortSelections.time === '오래된순' && (
            <ArrowUp
              size={15}
              strokeWidth={3}
              className='ml-1 text-primary-color'
              aria-label='오름차순 (오래된순) 정렬됨'
            />
          )}
        </div>
        <button
          onClick={openCreateModal}
          aria-label='새 폴더'
          className='inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300/40'
          title='새 폴더'
        >
          <FolderPlus size={18} className='shrink-0' />
        </button>
      </div>
      <hr className='mb-2 border-gray-300' />

      <div className='min-h-[200px]'>
        {isLoading ? (
          <div className='flex flex-col items-center justify-center py-12 text-gray-500'>
            <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
          </div>
        ) : !rootFolder ? (
          <div className='flex flex-col items-center justify-center rounded-lg py-12 text-center text-red-500'>
            <p className='mt-3 text-lg font-semibold'>
              오류: 최상위 폴더를 찾을 수 없습니다.
            </p>
            <p className='text-sm text-red-400'>
              관리자에게 문의하거나, 앱을 재시작해 주세요.{' '}
            </p>
          </div>
        ) : isEmptyList ? (
          <div className='flex flex-col items-center justify-center rounded-lg py-16 text-center text-gray-500'>
            <FileText className='h-8 w-8 text-gray-400' />
            <p className='text-md mt-4 font-semibold'>
              아직 파일이 존재하지 않습니다.
            </p>
          </div>
        ) : rootFolder ? (
          <>
            {sortedSecondLevelFolders.map((folder, _index) => {
              if (!folder || !folder.id) return null;
              return <FolderItem key={folder.id} folder={folder as any} />;
            })}
            {/* 루트 폴더 (1단계)에 속한 파일 목록 표시: 2단계 폴더 목록 아래에 배치 */}
            {Array.isArray(rootFiles) && rootFiles.length > 0 && (
              <ul className='space-y-1'>
                {sortedRootFiles.map((file) => {
                  if (!file || !file.id) return null;

                  return (
                    <FileItem
                      key={`root-file-${file.id}`}
                      file={file}
                      handleFileClick={handleFileClick}
                      openFileEditModal={openFileEditModal}
                      openFileMoveModal={openFileMoveModal}
                      showWarning={showWarning}
                      depth={0}
                    />
                  );
                })}
              </ul>
            )}
          </>
        ) : (
          <div className='text-center text-gray-500'>
            최상위 폴더가 없습니다.
          </div>
        )}
      </div>

      {/* 폴더 생성 모달 */}
      <CreateFolderModal
        isOpen={isModalOpen}
        newFolderName={newFolderName}
        isCreating={isCreating}
        onClose={closeCreateModal}
        onNameChange={setNewFolderName}
        onSubmit={handleCreateFolder}
      />

      {/* 파일 이동 모달 */}
      <RelocateFileModal
        isOpen={selectedFileId !== null}
        folders={folders}
        targetFolderId={targetFolderId}
        selectedFileId={selectedFileId || 0}
        isMoving={isMoving}
        onClose={closeMoveModal}
        onTargetChange={setTargetFolderId}
        onSubmit={handleMoveFile}
        onWarning={showWarning}
        excludeFolderId={currentFileFolderId}
      />

      {/* 폴더 삭제 확인 모달 */}
      <DeleteFolderModal
        isOpen={selectedDeleteFolderId !== null}
        isDeleting={isDeleting}
        onClose={closeDeleteModal}
        onConfirm={() => {
          if (selectedDeleteFolderId !== null) {
            handleDeleteFolder(selectedDeleteFolderId);
          }
        }}
      />

      {/* 폴더 공유 모달 */}
      <FolderShareModal
        isOpen={shareFolderId !== null}
        folderId={shareFolderId}
        onClose={closeShareModal}
        onShared={() => {
          // 공유 후 새로고침 필요시 폴더 목록 재조회
          loadFolders();
        }}
      />

      {/* 폴더 이름 수정 모달 */}
      <EditFolderNameModal
        isOpen={isEditModalOpen && selectedItemType === 'folder'}
        newName={newName}
        isUpdating={isUpdating}
        onClose={closeEditModal}
        onNameChange={setNewName}
        onSubmit={handleUpdateName}
      />

      {/* 파일 이름 수정 모달 */}
      <EditFileNameModal
        isOpen={isEditModalOpen && selectedItemType === 'file'}
        newName={newName}
        isUpdating={isUpdating}
        onClose={closeEditModal}
        onNameChange={setNewName}
        onSubmit={handleUpdateName}
      />
    </section>
  );
}

export default FileList;
