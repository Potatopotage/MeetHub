import type { SortableItem } from '../types/FileList';

type SortSelections = Record<string, string>;

/**
 * 파일/폴더 목록을 정렬하는 함수
 * duration이 0인 항목을 맨 아래로 정렬하고, 나머지는 날짜 기준으로 정렬
 */
export const sortList = (
  list: SortableItem[],
  sortSelections: SortSelections
): SortableItem[] => {
  const sortKey = 'time';
  const selectedOption = sortSelections[sortKey];
  const isAscending = selectedOption === '오래된순';

  return [...list].sort((a, b) => {
    if (!a || !b) return 0;

    // duration이 0인 항목을 맨 아래로 정렬
    const aIsIncomplete =
      a.duration === 0 || a.duration === null || a.duration === undefined;
    const bIsIncomplete =
      b.duration === 0 || b.duration === null || b.duration === undefined;

    if (aIsIncomplete && !bIsIncomplete) return 1;
    if (!aIsIncomplete && bIsIncomplete) return -1;
    if (aIsIncomplete && bIsIncomplete) return 0;

    // 둘 다 완성된 경우 기존 정렬 로직 적용
    const dateA = new Date(a.createdAt || 0).getTime();
    const dateB = new Date(b.createdAt || 0).getTime();

    if (dateA < dateB) return isAscending ? -1 : 1;
    if (dateA > dateB) return isAscending ? 1 : -1;
    return 0;
  });
};

