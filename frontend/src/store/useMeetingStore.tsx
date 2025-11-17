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
  hostId?: number | null;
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
    (set, get) => ({
      roomId: null,
      displayName: null,
      hostId: null,
      serverUrl: null,
      token: null,
      sidebarActiveItem: '',
      sidebarExpanded: false,
      hideDefaultSidebar: false,
      createdAt: null,

      setConnection: (payload: SetConnectionInput) => {
        // payload에 token이 있을 때만 업데이트
        if (payload.token && payload.serverUrl) {
          set({
            roomId:
              payload.roomId !== undefined ? payload.roomId : get().roomId,
            displayName:
              payload.displayName !== undefined
                ? payload.displayName
                : get().displayName,
            hostId:
              payload.hostId !== undefined ? payload.hostId : get().hostId,
            serverUrl: payload.serverUrl,
            token: payload.token,
          });

          console.warn('[setConnection] 토큰/URL 없음 - 무시됨');
        }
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

      clear: () => {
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
        });
      },

      setSidebarActiveItem: (item: string) =>
        set({ sidebarActiveItem: item, sidebarExpanded: item !== '' }),

      setSidebarExpanded: (expanded: boolean) =>
        set({ sidebarExpanded: expanded }),

      setHideDefaultSidebar: (hide: boolean) =>
        set({ hideDefaultSidebar: hide }),
    }),
    {
      name: 'meeting',
      version: 0,
      storage: createJSONStorage(() => sessionStorage),

      partialize: (state) => {
        // token과 serverUrl이 모두 있을 때만 저장
        if (!state.token || !state.serverUrl) {
          // 기존 sessionStorage 값 유지
          const existing = sessionStorage.getItem('meeting');
          if (existing) {
            const parsed = JSON.parse(existing);
            return parsed.state; // 기존 값 반환
          }
          return undefined as any; // 기존 값도 없으면 저장 안함
        }

        return {
          roomId: state.roomId,
          displayName: state.displayName,
          hostId: state.hostId,
          serverUrl: state.serverUrl,
          token: state.token,
          createdAt: state.createdAt,
        };
      },

      merge: (persistedState, currentState) => {
        // persistedState가 비어있거나 토큰이 없으면 무시
        if (
          !persistedState ||
          Object.keys(persistedState).length === 0 ||
          !(persistedState as any)?.token
        ) {
          return currentState;
        }

        return {
          ...currentState,
          ...(persistedState as Partial<MeetingState>),
        };
      },

      onRehydrateStorage: () => {
        return (error) => {
          if (error) {
            console.error('[onRehydrateStorage] 에러:', error);
          }
        };
      },
    }
  )
);
