// API 요청 타입
export interface CreateMeetingRequest {
  displayName: string;
  password: string;
}

// API 응답 타입
export interface CreateMeetingResponse {
  roomID: string;
  displayName: string;
  serverUrl: string;
  token: string;
}

// 폼 데이터 타입
export interface CreateMeetingFormData {
  displayName: string;
  password: string;
}
