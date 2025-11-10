import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFolderList } from '../../hooks/Folder/useListFolder';
import { useFolderMake } from '../../hooks/Folder/useCreateFolder';
import { useFolderMove } from '../../hooks/Folder/useFolderMove';
import { useDeleteFolder } from '../../hooks/Folder/useDeleteFolder';
import { useEditNameFolder } from '../../hooks/Folder/useEditNameFolder';
import { useToast } from '../../hooks/common/useToast';
import CreateFolderModal from '../Folder/CreateFolderModal';
import EditFolderNameModal from '../Folder/EditFolderNameModal';
import EditFileNameModal from '../Folder/EditFileNameModal';
import RelocateFileModal from '../Folder/RelocateFileModal';
import DeleteFolderModal from '../Folder/DeleteFolderModal';
import FolderShareModal from '../Folder/FolderShareModal';
import { FolderPlus } from 'lucide-react';
import FileItem from './FileItem';
import FolderRow from './FolderRow';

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

  const secondLevelFolders = getSecondLevelFolders();

  const isEmptyList = secondLevelFolders.length === 0 && rootFiles.length === 0;

  return (
    <section className='flex-1 bg-white p-6'>
      <div className='mb-2 flex items-center justify-between px-2'>
        <h1 className='text-2xl font-semibold'>나의 회의록</h1>
        {/* 폴더 추가 버튼 */}
        <button
          onClick={openCreateModal}
          aria-label='새 폴더'
          className='inline-flex items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300/40'
          title='새 폴더'
        >
          <FolderPlus size={18} className='shrink-0' />
        </button>
      </div>
      <hr className='mb-2 border-gray-300' />

      <div className='min-h-[200px] space-y-2'>
        {isLoading ? (
          <div className='text-center text-gray-500'>목록을 불러오는 중...</div>
        ) : !rootFolder ? (
          <div className='text-center text-gray-500'>
            오류: 최상위 폴더를 찾을 수 없습니다.        
          </div>
        ) : isEmptyList ? (
          <div className='py-8 text-center text-gray-500'>
            파일이 존재하지 않습니다. 위의 + 버튼을 눌러 폴더를 생성하거나
            회의를 시작하세요.
          </div>
        ) : rootFolder ? (
          <>
            {/* 2단계 폴더들만 표시 */}
            {secondLevelFolders.map((folder, _index) => {
              if (!folder || !folder.id) return null;
              return <FolderItem key={folder.id} folder={folder} />;
            })}
            {/* 루트 폴더 (1단계)에 속한 파일 목록 표시: 2단계 폴더 목록 아래에 배치 */}
            {Array.isArray(rootFiles) && rootFiles.length > 0 && (
              <ul className='mb-4 space-y-1'>
                {rootFiles.map((file) => {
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
