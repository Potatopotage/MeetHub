import apiClient from './axiosInstance';
import type { ApiResponse } from '../types/api';

import type {
  CreateMeetingRequest,
  CreateMeetingResponse,
  EnterMeetingRequest,
  EnterMeetingResponse,
  StartRecordingRequest,
  StartRecordingResponse,
  StopRecordingRequest,
  StopRecordingResponse,
  LeaveMeetingRequest,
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

// 회의 입장 API
export const enterMeeting = async (
  enterMeetingData: EnterMeetingRequest
): Promise<ApiResponse<EnterMeetingResponse>> => {
  const response = await apiClient.post<ApiResponse<EnterMeetingResponse>>(
    '/meetings/join',
    enterMeetingData
  );
  return response.data;
};

// 녹화 시작 API
export const startRecording = async (
  data: StartRecordingRequest
): Promise<ApiResponse<StartRecordingResponse>> => {
  const response = await apiClient.post<ApiResponse<StartRecordingResponse>>(
    '/meetings/recording/start',
    data
  );
  return response.data;
};

// 녹화 중지 API
export const stopRecording = async (
  data: StopRecordingRequest
): Promise<ApiResponse<StopRecordingResponse>> => {
  const response = await apiClient.post<ApiResponse<StopRecordingResponse>>(
    '/meetings/recording/stop',
    data
  );
  return response.data;
};

// 방 나가기 API
export const leaveMeeting = async (
  data: LeaveMeetingRequest
): Promise<ApiResponse<void>> => {
  const response = await apiClient.post<ApiResponse<void>>(
    '/meetings/leave',
    data
  );
  return response.data;
};
