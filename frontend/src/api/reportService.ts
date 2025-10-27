import apiClient from './axiosInstance';
import type { ShareContent } from '../types/report';
import type { ApiResponse } from '../types/api';

/**
 * 리포트 공유 링크 생성 API
 * @param reportId - 공유할 리포트의 ID
 */
export const shareReport = async (
  reportId: string
): Promise<ApiResponse<ShareContent | null>> => {
  const url = `/api/reports/${reportId}/share`;

  const response = await apiClient.post<ApiResponse<ShareContent | null>>(
    url,
    {}
  );

  return response.data;
};
