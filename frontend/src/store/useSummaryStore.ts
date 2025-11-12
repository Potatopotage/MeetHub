import { create } from 'zustand';

export type SummaryItem = {
  key: string;
  atSeconds: number;
  text: string;
  receivedAtMs: number;
};

type SummaryState = {
  items: SummaryItem[];
  keys: Set<string>;
  push: (input: { atSeconds: number; text: string }) => void;
  reset: () => void;
};

/**
 * 회의 중 수신한 5분 요약을 누적 보관
 * 최신이 상단으로 오도록 설정
 */
export const useSummaryStore = create<SummaryState>((set, get) => ({
  items: [],
  keys: new Set(),
  push: ({ atSeconds, text }) => {
    const cleanText = String(text ?? '').trim();
    if (!Number.isFinite(atSeconds) || !cleanText) return;

    const key = `${atSeconds}:${cleanText}`;
    const { keys } = get();
    if (keys.has(key)) return;

    const nextItem: SummaryItem = {
      key,
      atSeconds,
      text: cleanText,
      receivedAtMs: Date.now(),
    };

    set((state) => ({
      items: [nextItem, ...state.items],
      keys: new Set(state.keys).add(key),
    }));
  },
  reset: () => set({ items: [], keys: new Set() }),
}));
