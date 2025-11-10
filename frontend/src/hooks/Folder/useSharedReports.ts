import { useState, useEffect, useCallback } from 'react';
import type { ApiResponse } from '../../types/api';
import type { SharedFolder, SharedReport } from '../../types/sharedReport';
import type { Report } from '../../types/Folder';

import {
  getSharedReports,
  getSharedFolders,
} from '../../api/sharedReportService';
import { getFiles } from '../../api/FileService';

// 공유 폴더 트리 + 폴더별 파일 토글/로드 훅
export const useSharedFolderList = () => {
  const [folders, setFolders] = useState<SharedFolder[]>([]);
  const [folderFiles, setFolderFiles] = useState<{
    [folderId: number]: Report[];
  }>({});
  const [expandedFolders, setExpandedFolders] = useState<{
    [folderId: number]: boolean;
  }>({});
  const [isLoading, setIsLoading] = useState(true);

  // 공유 폴더 목록 로드
  const loadFolders = async () => {
    try {
      setIsLoading(true);
      const response: ApiResponse<SharedFolder[]> = await getSharedFolders();
      if (response.success && response.content) {
        // 최신순 정렬
        const sorted = [...response.content].sort((a, b) => {
          const da = new Date(a.createdAt).getTime();
          const db = new Date(b.createdAt).getTime();
          return db - da;
        });
        setFolders(sorted);
        setFolderFiles({});
      }
    } catch (e) {
      console.error('공유 폴더 목록 조회 실패:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // 폴더 토글 및 파일 목록 로드
  const toggleFolder = async (folderId: number) => {
    const isExpanded = expandedFolders[folderId];
    if (!isExpanded && !folderFiles[folderId]) {
      try {
        const response: ApiResponse<Report[]> = await getFiles(folderId);
        if (response.success && response.content) {
          setFolderFiles((prev) => ({
            ...prev,
            [folderId]: response.content || [],
          }));
        }
      } catch (e) {
        console.error('공유 폴더 파일 목록 조회 실패:', e);
        setFolderFiles((prev) => ({ ...prev, [folderId]: [] }));
      }
    }

    setExpandedFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  // 특정 폴더 파일 목록 선로딩
  const fetchFolderFiles = useCallback(
    async (folderId: number) => {
      if (folderFiles[folderId] !== undefined) return;
      try {
        const response: ApiResponse<Report[]> = await getFiles(folderId);
        setFolderFiles((prev) => ({
          ...prev,
          [folderId]:
            response.success && response.content ? response.content : [],
        }));
      } catch (e) {
        console.error('공유 폴더 파일 목록 조회 실패:', e);
        setFolderFiles((prev) => ({ ...prev, [folderId]: [] }));
      }
    },
    [folderFiles]
  );

  useEffect(() => {
    loadFolders();
  }, []);

  return {
    folders,
    folderFiles,
    expandedFolders,
    isLoading,
    loadFolders,
    toggleFolder,
    fetchFolderFiles,
  };
};

// 공유받은 파일(직접 공유) 목록 훅
export const useSharedReportList = () => {
  const [reports, setReports] = useState<SharedReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadReports = async () => {
    try {
      setIsLoading(true);
      const response: ApiResponse<SharedReport[]> = await getSharedReports();
      if (response.success && response.content) {
        // 최신순 정렬
        const sorted = [...response.content].sort((a, b) => {
          const da = new Date(a.createdAt).getTime();
          const db = new Date(b.createdAt).getTime();
          return db - da;
        });
        setReports(sorted);
      }
    } catch (e) {
      console.error('공유 파일 목록 조회 실패:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  return {
    reports,
    isLoading,
    loadReports,
  };
};
