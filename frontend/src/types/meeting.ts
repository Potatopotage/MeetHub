// API 요청 타입
export interface CreateMeetingRequest {
  displayName: string;
  password: string;
}

// API 응답 타입
export interface CreateMeetingResponse {
  roomId: string;
  displayName: string;
  hostId: number;
  serverUrl: string;
  token: string;
  createdAt: string;
}

// 폼 데이터 타입
export interface CreateMeetingFormData {
  displayName: string;
  password: string;
}

// 회의 입장 API 요청 타입
export interface EnterMeetingRequest {
  roomId: string;
  password: string;
}

// 회의 입장 API 응답 타입
export interface EnterMeetingResponse {
  roomId: string;
  displayName: string;
  hostId: number;
  serverUrl: string;
  token: string;
  createdAt: string;
}

// 폼 데이터 타입
export interface EnterMeetingFormData {
  roomId: string;
  password: string;
}

// 녹화 시작 요청
export interface StartRecordingRequest {
  roomId: string;
}

// 녹화 시작 응답
export interface StartRecordingResponse {
  success: boolean;
  message: string;
  content?: string;
  errorCode?: string;
}

// 녹화 중지 요청
export interface StopRecordingRequest {
  roomId: string;
}

// 녹화 중지 응답
export interface StopRecordingResponse {
  success: boolean;
  message: string;
  content?: string;
  errorCode?: string;
}

// 방 나가기 요청
export interface LeaveMeetingRequest {
  roomId: string;
}
