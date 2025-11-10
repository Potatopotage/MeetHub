import apiClient from './axiosInstance';
import type { ApiResponse } from '../types/api';
import type { SharedReport, SharedFolder } from '../types/sharedReport';

// 공유받은 파일 목록 조회 API
export const getSharedReports = async (): Promise<
  ApiResponse<SharedReport[]>
> => {
  const response = await apiClient.get<ApiResponse<SharedReport[]>>(
    '/me/filesystem/shared/file'
  );
  return response.data;
};

// 공유받은 폴더 목록 조회 API
export const getSharedFolders = async (): Promise<
  ApiResponse<SharedFolder[]>
> => {
  const response = await apiClient.get<ApiResponse<SharedFolder[]>>(
    '/me/filesystem/shared/folder'
  );
  return response.data;
};
