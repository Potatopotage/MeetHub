import { create } from 'zustand';

type MeetingConnection = {
  roomId: string | null;
  displayName: string | null;
  serverUrl: string | null;
  token: string | null;
};

type SetConnectionInput = {
  roomId?: string;
  displayName?: string;
  serverUrl?: string;
  token?: string;
};

type MeetingState = MeetingConnection & {
  setConnection: (payload: SetConnectionInput) => void;
  clear: () => void;
};

export const useMeetingStore = create<MeetingState>((set) => ({
  roomId: null,
  displayName: null,
  serverUrl: null,
  token: null,

  setConnection: (payload: SetConnectionInput) => {
    // 저장값 업데이트
    const normalizedRoomId = payload.roomId ?? payload.roomId ?? null;
    set((prev) => ({
      roomId: normalizedRoomId ?? prev.roomId,
      displayName: payload.displayName ?? prev.displayName,
      serverUrl: payload.serverUrl ?? prev.serverUrl,
      token: payload.token ?? prev.token,
    }));
  },

  clear: () =>
    // 모든 연결 정보를 메모리에서 제거
    set({
      roomId: null,
      displayName: null,
      serverUrl: null,
      token: null,
    }),
}));
