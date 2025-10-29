import apiClient from './axiosInstance';
import type { ApiResponse } from '../types/api';

// isHost 확인을 위해 임의로 생성한 프로필 조회 api
export interface MeResponse {
  email: string;
  name: string;
}

export async function fetchMe() {
  const res = await apiClient.get<ApiResponse<MeResponse>>('/me');
  return res.data;
}
