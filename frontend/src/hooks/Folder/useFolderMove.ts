import { useState } from 'react';
import { relocateItems } from '../../api/FileService';
import type { RelocateItems } from '../../types/Folder';
import { useToast } from '../common/useToast';

// 폴더/파일 이동 훅
export const useFolderMove = (onMoveCompleted?: () => void | Promise<void>) => {
  const [isMoving, setIsMoving] = useState(false); // 이동 진행 중 여부
  const [targetFolderId, setTargetFolderId] = useState<number | null>(null); // 이동할 대상 폴더 ID
  const [selectedFolderId, setSelectedFolderId] = useState<number | null>(null); // 이동할 폴더 ID
  const [selectedFileId, setSelectedFileId] = useState<number | null>(null); // 이동할 파일 ID

  // 드래그앤드롭 상태 관리
  // 드래그/편집 모드는 더 이상 사용하지 않음 (깊이 1 정책)

  // 토스트 창
  const { showSuccess, showError } = useToast();

  // 폴더 이동 핸들러 함수
  const handleMoveFolder = async (folderId: number, targetId: number) => {
    try {
      setIsMoving(true);

      const relocateData: RelocateItems = {
        targetId: targetId,
        folderRelocationInfos: [folderId],
        fileRelocationInfos: [],
      };

      const response = await relocateItems(relocateData);

      if (response.success) {
        showSuccess('폴더가 이동되었습니다!');
        // 폴더 이동 후 콜백 실행 (폴더 목록 다시 로드 등)
        if (onMoveCompleted) {
          await onMoveCompleted();
        }
      } else {
        showError(response.message || '폴더 이동에 실패했습니다.');
      }
    } catch (error: any) {
      console.error('폴더 이동 실패:', error);

      // 에러 응답에서 메시지 추출
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        '폴더 이동에 실패했습니다.';

      showError(errorMessage);
    } finally {
      setIsMoving(false);
      setTargetFolderId(null);
      setSelectedFolderId(null);
      setSelectedFileId(null);
    }
  };

  // 파일 이동 핸들러 함수
  const handleMoveFile = async (fileId: number, targetId: number) => {
    try {
      setIsMoving(true);

      // 실제 파일은 API 호출
      const relocateData: RelocateItems = {
        targetId: targetId,
        folderRelocationInfos: [],
        fileRelocationInfos: [fileId],
      };

      const response = await relocateItems(relocateData);

      if (response.success) {
        showSuccess('파일이 이동되었습니다!');
        // 파일 이동 후 콜백 실행 (폴더 목록 다시 로드 등)
        if (onMoveCompleted) {
          await onMoveCompleted();
        }
      } else {
        showError(response.message || '파일 이동에 실패했습니다.');
      }
    } catch (error: any) {
      console.error('파일 이동 실패:', error);

      // 에러 응답에서 메시지 추출
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        '파일 이동에 실패했습니다.';

      showError(errorMessage);
    } finally {
      setIsMoving(false);
      setTargetFolderId(null);
      setSelectedFolderId(null);
      setSelectedFileId(null);
    }
  };

  // 폴더 이동 모달 열기
  const openMoveModal = (folderId: number) => {
    setSelectedFolderId(folderId);
    setSelectedFileId(null);
    setTargetFolderId(null);
  };

  // 파일 이동 모달 열기
  const openFileMoveModal = (fileId: number) => {
    setSelectedFileId(fileId);
    setSelectedFolderId(null);
    setTargetFolderId(null);
  };

  // 이동 모달 닫기
  const closeMoveModal = () => {
    setSelectedFolderId(null);
    setSelectedFileId(null);
    setTargetFolderId(null);
  };

  // 드래그 관련 핸들러는 제거됨

  return {
    isMoving,
    targetFolderId,
    selectedFolderId,
    selectedFileId,
    handleMoveFolder,
    handleMoveFile,
    setTargetFolderId,
    openMoveModal,
    openFileMoveModal,
    closeMoveModal,
  };
};
