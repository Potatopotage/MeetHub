import { Loader2, FileText } from 'lucide-react';
import type { Folder, Report } from '../../types/Folder';
import type { SortableItem } from '../../types/FileList';
import FileItem from './FileItem';
import FolderItem from './FolderItem';

interface FileListContentProps {
  isLoading: boolean;
  rootFolder: Folder | undefined;
  isEmptyList: boolean;
  sortedSecondLevelFolders: SortableItem[];
  sortedRootFiles: SortableItem[];
  rootFiles: Report[];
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

const FileListContent = ({
  isLoading,
  rootFolder,
  isEmptyList,
  sortedSecondLevelFolders,
  sortedRootFiles,
  rootFiles,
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
}: FileListContentProps) => {
  return (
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
          {sortedSecondLevelFolders.map((folder) => {
            if (!folder || !folder.id) return null;
            return (
              <FolderItem
                key={folder.id}
                folder={folder as Folder}
                folderFiles={folderFiles}
                expandedFolders={expandedFolders}
                toggleFolder={toggleFolder}
                openFolderEditModal={openFolderEditModal}
                openShareModal={openShareModal}
                openDeleteModal={openDeleteModal}
                handleFileClick={handleFileClick}
                openFileEditModal={openFileEditModal}
                openFileMoveModal={openFileMoveModal}
                openFileDeleteModal={openFileDeleteModal}
                showWarning={showWarning}
              />
            );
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
                    openFileDeleteModal={openFileDeleteModal}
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
  );
};

export default FileListContent;

