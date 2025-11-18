import type { Folder, Report } from '../../types/Folder';
import FileItem from './FileItem';
import FolderRow from './FolderRow';

interface FolderItemProps {
  folder: Folder;
  level?: number;
  folderFiles: { [folderId: number]: Report[] };
  expandedFolders: { [folderId: number]: boolean };
  toggleFolder: (folderId: number) => void;
  openFolderEditModal: (id: number, currentName: string) => void;
  openShareModal: (id: number) => void;
  openDeleteModal: (id: number) => void;
  handleFileClick: (fileId: number) => void;
  openFileEditModal: (fileId: number, name: string) => void;
  openFileMoveModal: (fileId: number) => void;
  openFileDeleteModal?: (fileId: number) => void;
  showWarning: (message: string) => void;
}

const FolderItem = ({
  folder,
  level = 1,
  folderFiles,
  expandedFolders,
  toggleFolder,
  openFolderEditModal,
  openShareModal,
  openDeleteModal,
  handleFileClick,
  openFileEditModal,
  openFileMoveModal,
  openFileDeleteModal,
  showWarning,
}: FolderItemProps) => {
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
                      openFileDeleteModal={openFileDeleteModal}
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

export default FolderItem;

