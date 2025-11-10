import type { Folder } from '../../types/Folder';
import type React from 'react';

type SetState<T> = React.Dispatch<React.SetStateAction<T>>;

export interface DragHandlersContext {
  folders: Folder[];
  rootFolder: Folder | undefined;
  isEditMode: boolean;
  setIsEditMode: SetState<boolean>;
  draggedFolderId: number | null;
  setDraggedFolderId: SetState<number | null>;
  dragOverFolderId: number | null;
  setDragOverFolderId: SetState<number | null>;
  rootDragOver: boolean;
  setRootDragOver: SetState<boolean>;
  rootDragOverMiddle: boolean;
  setRootDragOverMiddle: SetState<boolean>;
  maxDepthWarning: number | null;
  setMaxDepthWarning: SetState<number | null>;
  getFolderLevel: (folder: Folder) => number;
  isSecondLevelFolder: (folder: Folder) => boolean;
  handleMoveFolder: (folderId: number, targetId: number) => Promise<void>;
  showError: (message: string) => void;
}

export function createDragHandlers(ctx: DragHandlersContext) {
  const {
    folders,
    rootFolder,
    isEditMode,
    setIsEditMode,
    draggedFolderId,
    setDraggedFolderId,
    setDragOverFolderId,
    setRootDragOver,
    setRootDragOverMiddle,
    setMaxDepthWarning,
    getFolderLevel,
    isSecondLevelFolder,
    handleMoveFolder,
    showError,
  } = ctx;

  const handleDragStart = (_e: React.DragEvent, _folderId: number) => {
    return; // drag 시작 비활성화 (현재 정책 유지)
  };

  const handleDragEnd = () => {
    setDraggedFolderId(null);
    setDragOverFolderId(null);
    setRootDragOver(false);
    setRootDragOverMiddle(false);
    setMaxDepthWarning(null);
    setIsEditMode(false);
  };

  const handleTopBorderDragOver = (
    e: React.DragEvent,
    isFirstSecondLevel: boolean,
  ) => {
    if (!isFirstSecondLevel || !isEditMode) {
      e.dataTransfer.dropEffect = 'none';
      return;
    }
    e.preventDefault();
    e.stopPropagation();

    const draggedId = draggedFolderId;
    if (!draggedId || !rootFolder) {
      e.dataTransfer.dropEffect = 'none';
      setRootDragOver(false);
      return;
    }
    const df = folders.find((f) => f.id === draggedId);
    if (!df) {
      e.dataTransfer.dropEffect = 'none';
      setRootDragOver(false);
    } else if (df.parentId !== null && !isSecondLevelFolder(df)) {
      e.dataTransfer.dropEffect = 'move';
      setRootDragOver(true);
    } else {
      e.dataTransfer.dropEffect = 'none';
      setRootDragOver(false);
    }
  };

  const handleTopBorderDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const relatedTarget = e.relatedTarget as HTMLElement;
    if (!relatedTarget || !e.currentTarget.contains(relatedTarget)) {
      setRootDragOver(false);
    }
  };

  const handleTopBorderDrop = (
    e: React.DragEvent,
    isFirstSecondLevel: boolean,
  ) => {
    if (!isFirstSecondLevel || !isEditMode) return;
    e.preventDefault();
    e.stopPropagation();
    setRootDragOver(false);

    const draggedId =
      draggedFolderId || Number(e.dataTransfer.getData('text/plain'));
    if (!draggedId || !rootFolder) return;

    const df = folders.find((f) => f.id === draggedId);
    if (df && df.parentId !== null && !isSecondLevelFolder(df)) {
      handleMoveFolder(draggedId, rootFolder.id);
      setDraggedFolderId(null);
      setIsEditMode(false);
    }
  };

  const handleDropZoneDragOver = (e: React.DragEvent, folder: Folder) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isEditMode) {
      e.dataTransfer.dropEffect = 'none';
      return;
    }

    const draggedId = draggedFolderId;
    if (!draggedId || draggedId === folder.id) {
      e.dataTransfer.dropEffect = 'none';
      setDragOverFolderId(null);
      return;
    }

    if (draggedId === folder.id) {
      e.dataTransfer.dropEffect = 'none';
      setDragOverFolderId(null);
      return;
    }

    const draggedFolder = folders.find((f) => f.id === draggedId);
    if (!draggedFolder) {
      e.dataTransfer.dropEffect = 'none';
      setDragOverFolderId(null);
      return;
    }

    const draggedFolderLevel = getFolderLevel(draggedFolder);
    const targetFolderLevel = getFolderLevel(folder);

    if (targetFolderLevel >= 6) {
      e.dataTransfer.dropEffect = 'none';
      setDragOverFolderId(null);
      setMaxDepthWarning(folder.id);
      return;
    }

    setMaxDepthWarning(null);

    if (
      draggedFolderLevel === targetFolderLevel &&
      draggedFolderLevel >= 4 &&
      draggedFolderLevel < 6
    ) {
      e.dataTransfer.dropEffect = 'move';
      setDragOverFolderId(folder.id);
      return;
    }

    e.dataTransfer.dropEffect = 'move';
    setDragOverFolderId(folder.id);
  };

  const handleDropZoneDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const relatedTarget = e.relatedTarget as HTMLElement;
    if (!relatedTarget || !e.currentTarget.contains(relatedTarget)) {
      setDragOverFolderId(null);
      setMaxDepthWarning(null);
    }
  };

  const handleDropZoneDrop = (e: React.DragEvent, folder: Folder) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverFolderId(null);
    if (!isEditMode) return;

    const draggedId =
      draggedFolderId || Number(e.dataTransfer.getData('text/plain'));
    if (!draggedId || draggedId === folder.id) return;

    const draggedFolder = folders.find((f) => f.id === draggedId);
    if (!draggedFolder) return;

    const draggedFolderLevel = getFolderLevel(draggedFolder);
    const targetFolderLevel = getFolderLevel(folder);

    if (targetFolderLevel >= 6) {
      showError('최대 깊이 제한입니다.');
      setDraggedFolderId(null);
      setMaxDepthWarning(null);
      setIsEditMode(false);
      return;
    }

    if (
      draggedFolderLevel === targetFolderLevel &&
      draggedFolderLevel >= 4 &&
      draggedFolderLevel < 6
    ) {
      handleMoveFolder(draggedId, folder.id);
      setDraggedFolderId(null);
      setIsEditMode(false);
      return;
    }

    handleMoveFolder(draggedId, folder.id);
    setDraggedFolderId(null);
    setIsEditMode(false);
  };

  const handleRootMiddleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isEditMode) {
      e.dataTransfer.dropEffect = 'none';
      return;
    }

    const draggedId = draggedFolderId;
    if (!draggedId || !rootFolder) return;
    const draggedFolder = folders.find((f) => f.id === draggedId);
    if (draggedFolder && draggedFolder.parentId !== null && !isSecondLevelFolder(draggedFolder)) {
      e.dataTransfer.dropEffect = 'move';
      setRootDragOverMiddle(true);
    } else {
      e.dataTransfer.dropEffect = 'none';
      setRootDragOverMiddle(false);
    }
  };

  const handleRootMiddleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const relatedTarget = e.relatedTarget as HTMLElement;
    if (!relatedTarget || !e.currentTarget.contains(relatedTarget)) {
      setRootDragOverMiddle(false);
    }
  };

  const handleRootMiddleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setRootDragOverMiddle(false);
    if (!isEditMode) return;
    const draggedId =
      draggedFolderId || Number(e.dataTransfer.getData('text/plain'));
    if (!draggedId || !rootFolder) return;
    const draggedFolder = folders.find((f) => f.id === draggedId);
    if (draggedFolder && draggedFolder.parentId !== null && !isSecondLevelFolder(draggedFolder)) {
      handleMoveFolder(draggedId, rootFolder.id);
      setDraggedFolderId(null);
      setIsEditMode(false);
    }
  };

  return {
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
  };
}


