import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type ChatMsg = {
  id: string;
  text: string;
  ts: number;
  senderId: string;
  senderName?: string;
};

type ChatState = {
  byRoom: Record<string, ChatMsg[]>;
  push: (roomId: string, msg: ChatMsg) => void;
  bulkPush: (roomId: string, msgs: ChatMsg[]) => void;
  clear: (roomId: string) => void;
};

const MAX_PER_ROOM = 500;

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      byRoom: {},
      push: (roomId, msg) => {
        const prev = get().byRoom[roomId] ?? [];
        const next = [...prev, msg].slice(-MAX_PER_ROOM);
        set({ byRoom: { ...get().byRoom, [roomId]: next } });
      },
      bulkPush: (roomId, msgs) => {
        const prev = get().byRoom[roomId] ?? [];
        const next = [...prev, ...msgs].slice(-MAX_PER_ROOM);
        set({ byRoom: { ...get().byRoom, [roomId]: next } });
      },
      clear: (roomId) => {
        const copy = { ...get().byRoom };
        delete copy[roomId];
        set({ byRoom: copy });
      },
    }),
    {
      name: 'lk-chat-v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);
