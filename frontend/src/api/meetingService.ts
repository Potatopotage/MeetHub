import apiClient from './axiosInstance';
import type { ApiResponse } from '../types/api';

import type {
  CreateMeetingRequest,
  CreateMeetingResponse,
} from '../types/meeting';

// 회의 생성 API
export const createMeeting = async (
  createMeetingData: CreateMeetingRequest
): Promise<ApiResponse<CreateMeetingResponse>> => {
  const response = await apiClient.post<ApiResponse<CreateMeetingResponse>>(
    '/meetings',
    createMeetingData
  );
  return response.data;
};
