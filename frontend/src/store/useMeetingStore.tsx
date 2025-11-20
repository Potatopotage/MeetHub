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
  _hasHydrated: boolean;
  sidebarActiveItem: string;
  sidebarExpanded: boolean;
  hideDefaultSidebar: boolean;

  setHasHydrated: (state: boolean) => void;
  setConnection: (payload: SetConnectionInput) => void;
  clear: () => void;
  setSidebarActiveItem: (item: string) => void;
  setSidebarExpanded: (expanded: boolean) => void;
  setHideDefaultSidebar: (hide: boolean) => void;
};

export const useMeetingStore = create<MeetingState>()(
  persist(
    (set) => ({
      // 초기 상태
      _hasHydrated: false,
      roomId: null,
      displayName: null,
      hostId: null,
      serverUrl: null,
      token: null,
      createdAt: null,
      sidebarActiveItem: '',
      sidebarExpanded: false,
      hideDefaultSidebar: false,

      // ⭐ 액션 함수들
      setHasHydrated: (state: boolean) => {
        set({ _hasHydrated: state });
      },

      setConnection: (payload: SetConnectionInput) => {
        set((prev) => ({
          roomId: payload.roomId ?? prev.roomId,
          displayName: payload.displayName ?? prev.displayName,
          hostId: payload.hostId !== undefined ? payload.hostId : prev.hostId,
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

      // ⭐ partialize 단순화 - 데이터만 저장, 함수 제외
      partialize: (state) => ({
        roomId: state.roomId,
        displayName: state.displayName,
        hostId: state.hostId,
        serverUrl: state.serverUrl,
        token: state.token,
        createdAt: state.createdAt,
        _hasHydrated: state._hasHydrated,
      }),

      // ⭐ merge 단순화
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<MeetingState>;

        // persistedState가 없거나 비어있으면 현재 상태 유지
        if (!persisted || Object.keys(persisted).length === 0) {
          return currentState;
        }

        return {
          ...currentState,
          ...persisted,
        };
      },

      // ⭐ onRehydrateStorage 올바른 형식으로 수정
      onRehydrateStorage: () => {
        // console.log('[onRehydrateStorage] 시작');

        return (state, error) => {
          if (error) {
            console.error('[onRehydrateStorage] 에러:', error);
          } else {
            // console.log('[onRehydrateStorage] 완료:', state);
            // rehydration 완료 후 플래그 설정
            if (state) {
              state.setHasHydrated(true);
            }
          }
        };
      },
    }
  )
);
