import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type MeetingConnection = {
  roomId: string | null;
  displayName: string | null;
  hostId: number | null;
  serverUrl: string | null;
  token: string | null;
  createdAt: string | null;
};

type SetConnectionInput = {
  roomId?: string;
  displayName?: string;
  hostId: number | null;
  serverUrl?: string;
  token?: string;
  createdAt?: string;
};

type MeetingState = MeetingConnection & {
  setConnection: (payload: SetConnectionInput) => void;
  clear: () => void;
  sidebarActiveItem: string;
  sidebarExpanded: boolean;
  hideDefaultSidebar: boolean;
  setSidebarActiveItem: (item: string) => void;
  setSidebarExpanded: (expanded: boolean) => void;
  setHideDefaultSidebar: (hide: boolean) => void;
};

export const useMeetingStore = create<MeetingState>()(
  persist(
    (set) => ({
      roomId: null,
      displayName: null,
      hostId: null,
      serverUrl: null,
      token: null,
      createdAt: null,

      setConnection: (payload: SetConnectionInput) => {
        // 저장값 업데이트
        const normalizedRoomId = payload.roomId ?? payload.roomId ?? null;
        set((prev) => ({
          roomId: normalizedRoomId ?? prev.roomId,
          displayName: payload.displayName ?? prev.displayName,
          hostId: payload.hostId ?? prev.hostId,
          serverUrl: payload.serverUrl ?? prev.serverUrl,
          token: payload.token ?? prev.token,
          createdAt: payload.createdAt ?? prev.createdAt,
        }));
      },

      clear: () =>
        // 모든 연결 정보를 메모리에서 제거
        set({
          roomId: null,
          displayName: null,
          hostId: null,
          serverUrl: null,
          token: null,
          createdAt: null,
          sidebarActiveItem: '',
          sidebarExpanded: false,
          hideDefaultSidebar: false,
        }),

      sidebarActiveItem: '',
      sidebarExpanded: false,
      hideDefaultSidebar: false,
      setSidebarActiveItem: (item: string) =>
        set({ sidebarActiveItem: item, sidebarExpanded: item !== '' }),
      setSidebarExpanded: (expanded: boolean) =>
        set({ sidebarExpanded: expanded }),
      setHideDefaultSidebar: (hide: boolean) =>
        set({ hideDefaultSidebar: hide }),
    }),
    {
      name: 'meeting',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        roomId: state.roomId,
        displayName: state.displayName,
        hostId: state.hostId,
        serverUrl: state.serverUrl,
        token: state.token,
        createdAt: state.createdAt,
      }),
    }
  )
);
