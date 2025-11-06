import { useState, useEffect, useRef } from 'react';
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
import RelocateFolderModal from '../Folder/RelocateFolderModal';
import RelocateFileModal from '../Folder/RelocateFileModal';
import DeleteFolderModal from '../Folder/DeleteFolderModal';
import { FolderPlus, MoreVertical } from 'lucide-react';
import FileItem from './FileItem';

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
    selectedFolderId,
    selectedFileId,
    handleMoveFolder,
    handleMoveFile,
    setTargetFolderId,
    // openMoveModal,
    openFileMoveModal,
    closeMoveModal,
    // 드래그앤드롭 관련
    dragOverFolderId,
    rootDragOver,
    rootDragOverMiddle,
    isEditMode,
    maxDepthWarning,
    handleDragStart,
    handleDragEnd,
    handleTopBorderDragOver,
    handleTopBorderDragLeave,
    handleTopBorderDrop,
    handleDropZoneDragOver,
    handleDropZoneDragLeave,
    handleDropZoneDrop,
    handleRootMiddleDragOver,
    handleRootMiddleDragLeave,
    handleRootMiddleDrop,
  } = useFolderMove(loadFolders, folders);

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
   * 특정 부모 폴더의 하위 폴더 목록을 반환
   * @param parentId - 부모 폴더의 ID (null인 경우 최상위 폴더)
   * @returns 해당 부모 폴더의 자식 폴더 배열
   */
  const getChildFolders = (parentId: number | null) => {
    if (!Array.isArray(folders)) return [];
    return folders.filter((folder) => folder?.parentId === parentId);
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
    isFirstSecondLevel = false,
    level = 1,
  }: {
    folder: (typeof folders)[0];
    isFirstSecondLevel?: boolean;
    level?: number;
  }) => {
    // 현재 폴더가 드래그 중인지 여부를 관리하는 상태
    const [isDragging, setIsDragging] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const menuRef = useRef<HTMLDivElement>(null);

    // 폴더 유효성 검사
    if (!folder || !folder.id) {
      return null;
    }

    // 현재 폴더의 직접 자식 폴더 목록
    const childFolders = getChildFolders(folder.id);
    // 현재 폴더의 파일 목록이 로드되었는지 여부
    const filesLoaded = folderFiles?.[folder.id] !== undefined;
    // 현재 폴더의 파일 목록
    const currentFiles = folderFiles?.[folder.id];
    // 현재 폴더에 파일이 있는지 여부
    // const hasFiles =
    //   filesLoaded && Array.isArray(currentFiles) && currentFiles.length > 0;
    // 현재 폴더에 자식 폴더나 파일이 있는지 여부
    // const hasChildren = childFolders.length > 0 || hasFiles;

    // 현재 폴더 위에 드래그 중인 아이템이 있는지 여부
    const isDragOver = dragOverFolderId === folder.id;

    // 메뉴 토글 함수
    const toggleMenu = (e: React.MouseEvent) => {
      e.stopPropagation();
      setIsMenuOpen((prev) => !prev);
    };

    // 메뉴 닫기 함수
    const closeMenu = () => {
      setIsMenuOpen(false);
    };

    // 메뉴 팝오버 관리
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;

        // 1. 폴더 메뉴 외부 클릭 감지
        if (
          isMenuOpen &&
          menuRef.current &&
          !menuRef.current.contains(target)
        ) {
          closeMenu();
        }
      };

      if (isMenuOpen) {
        document.addEventListener('mousedown', handleClickOutside);
      }

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [isMenuOpen]);

    return (
      <div className='relative'>
        {/* 첫 번째 2단계 폴더 위쪽 테두리 (가장 바깥쪽으로 이동용) */}
        {isFirstSecondLevel && isEditMode && (
          <div
            onDragOver={(e) => {
              try {
                handleTopBorderDragOver?.(e, isFirstSecondLevel);
              } catch (error) {
                console.error('Top border drag over error:', error);
              }
            }}
            onDragLeave={(e) => {
              try {
                handleTopBorderDragLeave?.(e);
              } catch (error) {
                console.error('Top border drag leave error:', error);
              }
            }}
            onDrop={(e) => {
              try {
                handleTopBorderDrop?.(e, isFirstSecondLevel);
              } catch (error) {
                console.error('Top border drop error:', error);
              }
            }}
            className={`relative mb-2 ml-8 h-1 transition-all ${
              rootDragOver ? 'bg-blue-500' : 'bg-blue-300'
            }`}
          >
            {rootDragOver && (
              <div className='absolute -top-6 left-0 right-0 flex items-center justify-start'>
                <span className='bg-white px-2 text-xs font-semibold text-blue-600'>
                  여기에 드롭하여 2단계 폴더로 이동
                </span>
              </div>
            )}
          </div>
        )}
        {/* 폴더 헤더 */}
        <div className={`rounded-lg pt-1 ${isDragging ? 'opacity-50' : ''}`}>
          <div
            className='flex h-9 items-center gap-2 pr-2'
            style={{
              paddingLeft: `${Math.max(0, Math.min(level - 1, 7)) * 16}px`,
            }}
          >
            {/* 폴더 이름 영역 (드래그 및 드롭 가능) */}
            <div
              // draggable={true}
              onDragStart={(e) => {
                try {
                  setIsDragging(true);
                  handleDragStart?.(e, folder.id);
                } catch (error) {
                  console.error('Drag start error:', error);
                  setIsDragging(false);
                }
              }}
              onDragEnd={() => {
                try {
                  setIsDragging(false);
                  handleDragEnd?.();
                } catch (error) {
                  console.error('Drag end error:', error);
                }
              }}
              onDragOver={(e) => {
                try {
                  handleDropZoneDragOver?.(e, folder);
                } catch (error) {
                  console.error('Drag over error:', error);
                }
              }}
              onDragLeave={(e) => {
                try {
                  handleDropZoneDragLeave?.(e);
                } catch (error) {
                  console.error('Drag leave error:', error);
                }
              }}
              onDrop={(e) => {
                try {
                  handleDropZoneDrop?.(e, folder);
                } catch (error) {
                  console.error('Drop error:', error);
                }
              }}
              className={`flex flex-1 cursor-move items-center rounded py-1 pl-2 pr-1 transition-all ${
                maxDepthWarning === folder.id && isEditMode
                  ? 'border-2 border-red-500 bg-red-100'
                  : isDragOver &&
                      isEditMode &&
                      (!rootFolder || folder.id !== rootFolder.id)
                    ? 'border-2 border-blue-500 bg-blue-100'
                    : ''
              }`}
            >
              <button
                onClick={() => {
                  try {
                    if (folder.id && toggleFolder) {
                      toggleFolder(folder.id);
                    }
                  } catch (error) {
                    console.error('Toggle folder error:', error);
                  }
                }}
                className='flex h-5 w-5 items-center justify-center hover:bg-gray-50 disabled:hover:bg-transparent'
                // disabled={!hasChildren}
                draggable={false}
                onMouseDown={(e) => e.stopPropagation()}
                title='펼치기'
              >
                <svg
                  className={`h-4 w-4 transition-transform ${expandedFolders?.[folder.id] ? 'rotate-90' : ''}`}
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
                className='flex h-6 w-6 items-center justify-center text-gray-600'
                aria-hidden
              >
                <svg
                  className='h-5 w-5'
                  viewBox='0 0 20 20'
                  fill='currentColor'
                >
                  <path d='M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z' />
                </svg>
              </div>
              <span className='ml-2 flex-1 truncate font-medium'>
                {folder.name || '이름 없음'}
              </span>
              {maxDepthWarning === folder.id && isEditMode && (
                <span className='ml-2 text-xs font-semibold text-red-600'>
                  최대 깊이 제한입니다.
                </span>
              )}
              {isDragOver &&
                isEditMode &&
                (!rootFolder || folder.id !== rootFolder.id) &&
                maxDepthWarning !== folder.id && (
                  <span className='ml-2 text-xs font-semibold text-blue-600'>
                    여기에 드롭하여 {folder.name || '폴더'}로 이동
                  </span>
                )}
            </div>
            <div className='relative' ref={menuRef}>
              <button
                onClick={toggleMenu}
                className='rounded p-1 text-gray-500 hover:bg-gray-100'
                title='폴더 옵션'
                draggable={false}
              >
                <MoreVertical size={18} />
              </button>

              {isMenuOpen && (
                <div className='absolute right-0 z-10 mt-2 w-40 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none'>
                  <div
                    className='py-1'
                    role='menu'
                    aria-orientation='vertical'
                    aria-labelledby='options-menu'
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        closeMenu();
                        if (folder.id && openFolderEditModal) {
                          openFolderEditModal(folder.id, folder.name || '');
                        }
                      }}
                      className='block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100'
                      role='menuitem'
                    >
                      이름 바꾸기
                    </button>
                    {/* <button
                      onClick={(e) => {
                        e.stopPropagation();
                        closeMenu();
                        if (folder.id && openMoveModal) {
                          openMoveModal(folder.id);
                        }
                      }}
                      className='block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100'
                      role='menuitem'
                    >
                      위치 이동
                    </button> */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        closeMenu();
                        if (folder.id && openDeleteModal) {
                          openDeleteModal(folder.id);
                        }
                      }}
                      className='block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50'
                      role='menuitem'
                    >
                      삭제
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* 하위 폴더와 파일 목록 (재귀적으로 3단계, 4단계 등 모든 레벨 표시) */}
          {expandedFolders?.[folder.id] && (
            <div className='mt-1'>
              <ul className='space-y-1'>
                {Array.isArray(childFolders) &&
                  childFolders.map((childFolder) => {
                    if (!childFolder || !childFolder.id) return null;
                    return (
                      <li key={childFolder.id}>
                        <FolderItem folder={childFolder} level={level + 1} />
                      </li>
                    );
                  })}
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
      </div>
    );
  };

  const secondLevelFolders = getSecondLevelFolders();

  const isEmptyList = secondLevelFolders.length === 0 && rootFiles.length === 0;

  return (
    <section className='flex-1 bg-white p-6'>
      <div className='mb-2 flex items-center justify-between px-2'>
        <h1 className='text-xl font-semibold'>나의 회의록</h1>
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

      {/* 폴더 리스트 - 2단계와 3단계 폴더 표시 */}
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
            {secondLevelFolders.map((folder, index) => {
              if (!folder || !folder.id) return null;
              return (
                <FolderItem
                  key={folder.id}
                  folder={folder}
                  isFirstSecondLevel={index === 0}
                />
              );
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
            {/* 루트 레벨 드롭 영역 (3단계 → 2단계 이동용) - 2단계 폴더 목록 끝 - 편집 모드일 때만 표시 */}
            {isEditMode && (
              <div
                onDragOver={(e) => {
                  try {
                    handleRootMiddleDragOver?.(e);
                  } catch (error) {
                    console.error('Root middle drag over error:', error);
                  }
                }}
                onDragLeave={(e) => {
                  try {
                    handleRootMiddleDragLeave?.(e);
                  } catch (error) {
                    console.error('Root middle drag leave error:', error);
                  }
                }}
                onDrop={(e) => {
                  try {
                    handleRootMiddleDrop?.(e);
                  } catch (error) {
                    console.error('Root middle drop error:', error);
                  }
                }}
                className={`relative mb-4 ml-8 mt-4 h-1 transition-all ${
                  rootDragOverMiddle ? 'bg-blue-500' : 'bg-blue-300'
                }`}
              >
                {rootDragOverMiddle && (
                  <div className='absolute -top-6 left-0 right-0 flex items-center justify-start'>
                    <span className='bg-white px-2 text-xs font-semibold text-blue-600'>
                      여기에 드롭하여 2단계 폴더로 이동
                    </span>
                  </div>
                )}
              </div>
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

      {/* 폴더 이동 모달 */}
      <RelocateFolderModal
        isOpen={selectedFolderId !== null}
        folders={folders}
        targetFolderId={targetFolderId}
        selectedFolderId={selectedFolderId || 0}
        isMoving={isMoving}
        onClose={closeMoveModal}
        onTargetChange={setTargetFolderId}
        onSubmit={handleMoveFolder}
        onWarning={showWarning}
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
