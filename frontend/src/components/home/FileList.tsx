import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFolderList } from '../../hooks/Folder/useListFolder';
import { useFolderMake } from '../../hooks/Folder/useCreateFolder';
import { useFolderMove } from '../../hooks/Folder/useFolderMove';
import { useDeleteFolder } from '../../hooks/Folder/useDeleteFolder';
import { useEditNameFolder } from '../../hooks/Folder/useEditNameFolder';
import { useToast } from '../../hooks/common/useToast';
import { useReportLoadingStore } from '../../store/useReportLoadingStore';
import useDeleteReport from '../../hooks/report/useDeleteReport';
import type { SortKey, SortableItem } from '../../types/FileList';
import { DEFAULT_SORT_SELECTIONS } from '../../types/FileList';
import { sortList } from '../../utils/fileListSort';
import FileListHeader from './FileListHeader';
import FileListContent from './FileListContent';
import FileListModals from './FileListModals';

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

  // 파일 삭제 관리
  const { deleteReport, isDeleting: isDeletingFile } = useDeleteReport();
  const [showDeleteFileModal, setShowDeleteFileModal] = useState(false);
  const [selectedFileIdToDelete, setSelectedFileIdToDelete] = useState<number | null>(null);

  const openDeleteFileModal = (fileId: number) => {
    setSelectedFileIdToDelete(fileId);
    setShowDeleteFileModal(true);
  };

  const closeDeleteFileModal = () => {
    setShowDeleteFileModal(false);
    setSelectedFileIdToDelete(null);
  };

  const handleDeleteFile = async () => {
    if (!selectedFileIdToDelete || isDeletingFile) return;
    const ok = await deleteReport(String(selectedFileIdToDelete), {
      skipConfirm: true,
    });
    if (ok) closeDeleteFileModal();
  };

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
   * duration이 0이면 로딩 컴포넌트 표시, 아니면 리포트 상세 페이지로 이동
   * @param fileId - 클릭한 파일(회의)의 ID
   */
  const handleFileClick = (fileId: number) => {
    if (!fileId || isNaN(fileId)) {
      console.error('Invalid file ID:', fileId);
      return;
    }

    // 클릭한 파일 찾기
    const clickedFile = rootFiles.find((file) => file.id === fileId);

    // duration이 0이면 미완성 회의록이므로 로딩 컴포넌트 표시
    if (
      clickedFile &&
      (clickedFile.duration === 0 ||
        clickedFile.duration === null ||
        clickedFile.duration === undefined)
    ) {
      showLoading();
      return;
    }

    // 완성된 회의록이면 상세 페이지로 이동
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

  const sortedSecondLevelFolders = sortList(
    getSecondLevelFolders() as SortableItem[],
    sortSelections
  );
  const sortedRootFiles = sortList(rootFiles, sortSelections);
  const isEmptyList =
    sortedSecondLevelFolders.length === 0 && rootFiles.length === 0;

  return (
    <section className='flex-1 bg-gray-50 p-6'>
      <FileListHeader
        sortSelections={sortSelections}
        onSortChange={handleSortChange}
        onCreateFolder={openCreateModal}
      />

      <FileListContent
        isLoading={isLoading}
        rootFolder={rootFolder}
        isEmptyList={isEmptyList}
        sortedSecondLevelFolders={sortedSecondLevelFolders}
        sortedRootFiles={sortedRootFiles}
        rootFiles={rootFiles}
        folderFiles={folderFiles}
        expandedFolders={expandedFolders}
        toggleFolder={toggleFolder}
        openFolderEditModal={openFolderEditModal}
        openShareModal={openShareModal}
        openDeleteModal={openDeleteModal}
        handleFileClick={handleFileClick}
        openFileEditModal={openFileEditModal}
        openFileMoveModal={openFileMoveModal}
        openFileDeleteModal={openDeleteFileModal}
        showWarning={showWarning}
      />

      <FileListModals
        isCreateModalOpen={isModalOpen}
        newFolderName={newFolderName}
        isCreating={isCreating}
        onCloseCreateModal={closeCreateModal}
        onNewFolderNameChange={setNewFolderName}
        onCreateFolder={handleCreateFolder}
        selectedFileId={selectedFileId}
        folders={folders}
        targetFolderId={targetFolderId}
        isMoving={isMoving}
        onCloseMoveModal={closeMoveModal}
        onTargetFolderIdChange={setTargetFolderId}
        onMoveFile={handleMoveFile}
        onWarning={showWarning}
        currentFileFolderId={currentFileFolderId}
        selectedDeleteFolderId={selectedDeleteFolderId}
        isDeleting={isDeleting}
        onCloseDeleteModal={closeDeleteModal}
        onDeleteFolder={handleDeleteFolder}
        shareFolderId={shareFolderId}
        onCloseShareModal={closeShareModal}
        onShared={() => {
          // 공유 후 새로고침 필요시 폴더 목록 재조회
          loadFolders();
        }}
        isEditModalOpen={isEditModalOpen}
        selectedItemType={selectedItemType}
        newName={newName}
        isUpdating={isUpdating}
        onCloseEditModal={closeEditModal}
        onNewNameChange={setNewName}
        onUpdateName={handleUpdateName}
        showDeleteFileModal={showDeleteFileModal}
        isDeletingFile={isDeletingFile}
        onCloseDeleteFileModal={closeDeleteFileModal}
        onDeleteFile={handleDeleteFile}
      />
    </section>
  );
}

export default FileList;
