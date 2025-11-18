import type { Folder } from '../../types/Folder';
import CreateFolderModal from '../Folder/CreateFolderModal';
import EditFolderNameModal from '../Folder/EditFolderNameModal';
import EditFileNameModal from '../Folder/EditFileNameModal';
import RelocateFileModal from '../Folder/RelocateFileModal';
import DeleteFolderModal from '../Folder/DeleteFolderModal';
import FolderShareModal from '../Folder/FolderShareModal';
import DeleteFileModal from './DeleteFileModal';

interface FileListModalsProps {
  // 폴더 생성 모달
  isCreateModalOpen: boolean;
  newFolderName: string;
  isCreating: boolean;
  onCloseCreateModal: () => void;
  onNewFolderNameChange: (name: string) => void;
  onCreateFolder: () => void;

  // 파일 이동 모달
  selectedFileId: number | null;
  folders: Folder[];
  targetFolderId: number | null;
  isMoving: boolean;
  onCloseMoveModal: () => void;
  onTargetFolderIdChange: (id: number | null) => void;
  onMoveFile: (fileId: number, targetId: number) => void;
  onWarning: (message: string) => void;
  currentFileFolderId: number | null;

  // 폴더 삭제 모달
  selectedDeleteFolderId: number | null;
  isDeleting: boolean;
  onCloseDeleteModal: () => void;
  onDeleteFolder: (id: number) => void;

  // 폴더 공유 모달
  shareFolderId: number | null;
  onCloseShareModal: () => void;
  onShared: () => void;

  // 폴더/파일 이름 수정 모달
  isEditModalOpen: boolean;
  selectedItemType: 'folder' | 'file' | null;
  newName: string;
  isUpdating: boolean;
  onCloseEditModal: () => void;
  onNewNameChange: (name: string) => void;
  onUpdateName: () => void;

  // 파일 삭제 모달
  showDeleteFileModal: boolean;
  isDeletingFile: boolean;
  onCloseDeleteFileModal: () => void;
  onDeleteFile: () => void;
}

const FileListModals = ({
  isCreateModalOpen,
  newFolderName,
  isCreating,
  onCloseCreateModal,
  onNewFolderNameChange,
  onCreateFolder,
  selectedFileId,
  folders,
  targetFolderId,
  isMoving,
  onCloseMoveModal,
  onTargetFolderIdChange,
  onMoveFile,
  onWarning,
  currentFileFolderId,
  selectedDeleteFolderId,
  isDeleting,
  onCloseDeleteModal,
  onDeleteFolder,
  shareFolderId,
  onCloseShareModal,
  onShared,
  isEditModalOpen,
  selectedItemType,
  newName,
  isUpdating,
  onCloseEditModal,
  onNewNameChange,
  onUpdateName,
  showDeleteFileModal,
  isDeletingFile,
  onCloseDeleteFileModal,
  onDeleteFile,
}: FileListModalsProps) => {
  return (
    <>
      {/* 폴더 생성 모달 */}
      <CreateFolderModal
        isOpen={isCreateModalOpen}
        newFolderName={newFolderName}
        isCreating={isCreating}
        onClose={onCloseCreateModal}
        onNameChange={onNewFolderNameChange}
        onSubmit={onCreateFolder}
      />

      {/* 파일 이동 모달 */}
      <RelocateFileModal
        isOpen={selectedFileId !== null}
        folders={folders}
        targetFolderId={targetFolderId}
        selectedFileId={selectedFileId || 0}
        isMoving={isMoving}
        onClose={onCloseMoveModal}
        onTargetChange={onTargetFolderIdChange}
        onSubmit={onMoveFile}
        onWarning={onWarning}
        excludeFolderId={currentFileFolderId}
      />

      {/* 폴더 삭제 확인 모달 */}
      <DeleteFolderModal
        isOpen={selectedDeleteFolderId !== null}
        isDeleting={isDeleting}
        onClose={onCloseDeleteModal}
        onConfirm={() => {
          if (selectedDeleteFolderId !== null) {
            onDeleteFolder(selectedDeleteFolderId);
          }
        }}
      />

      {/* 폴더 공유 모달 */}
      <FolderShareModal
        isOpen={shareFolderId !== null}
        folderId={shareFolderId}
        onClose={onCloseShareModal}
        onShared={onShared}
      />

      {/* 폴더 이름 수정 모달 */}
      <EditFolderNameModal
        isOpen={isEditModalOpen && selectedItemType === 'folder'}
        newName={newName}
        isUpdating={isUpdating}
        onClose={onCloseEditModal}
        onNameChange={onNewNameChange}
        onSubmit={onUpdateName}
      />

      {/* 파일 이름 수정 모달 */}
      <EditFileNameModal
        isOpen={isEditModalOpen && selectedItemType === 'file'}
        newName={newName}
        isUpdating={isUpdating}
        onClose={onCloseEditModal}
        onNameChange={onNewNameChange}
        onSubmit={onUpdateName}
      />

      {/* 파일 삭제 확인 모달 */}
      <DeleteFileModal
        isOpen={showDeleteFileModal}
        isDeleting={isDeletingFile}
        onClose={onCloseDeleteFileModal}
        onConfirm={onDeleteFile}
      />
    </>
  );
};

export default FileListModals;

