export type SortKey = 'time';

export const SORT_OPTIONS: Record<SortKey, string[]> = {
  time: ['최신순', '오래된순'],
};

export const DEFAULT_SORT_SELECTIONS: Record<SortKey, string> = {
  time: SORT_OPTIONS.time[0],
};

// 정렬 가능한 단일 아이템의 타입을 명시합니다.
export interface SortableItem {
  id: number;
  name: string;
  createdAt: string;
  parentId?: number | null;
  duration?: number;
}

