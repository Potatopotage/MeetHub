import { useEffect, useState, type RefObject } from 'react';

// 튜토리얼에서 하이라이트할 각 버튼 요소의 ref 참조 인터페이스
export interface HighlightRefs {
  record: RefObject<HTMLButtonElement>;
  summary: RefObject<HTMLButtonElement>;
  screen: RefObject<HTMLButtonElement>;
  screenEdit: RefObject<HTMLButtonElement>;
  caption: RefObject<HTMLButtonElement>;
  participant: RefObject<HTMLButtonElement>;
  chatting: RefObject<HTMLButtonElement>;
}
// 각 버튼 요소의 현재 위치와 크기 정보 인터페이스
export interface HighlightPositions {
  record: DOMRect | null;
  summary: DOMRect | null;
  screen: DOMRect | null;
  screenEdit: DOMRect | null;
  caption: DOMRect | null;
  participant: DOMRect | null;
  chatting: DOMRect | null;
}
// useHighlightPositions: 각 버튼 요소의 실시간 위치 정보를 추적하는 커스텀 훅
export const useHighlightPositions = (refs: HighlightRefs) => {
  const [positions, setPositions] = useState<HighlightPositions>({
    record: null,
    summary: null,
    screen: null,
    screenEdit: null,
    caption: null,
    participant: null,
    chatting: null,
  });

  useEffect(() => {
    const updatePositions = () => {
      setPositions({
        record: refs.record.current?.getBoundingClientRect() ?? null,
        summary: refs.summary.current?.getBoundingClientRect() ?? null,
        screen: refs.screen.current?.getBoundingClientRect() ?? null,
        screenEdit: refs.screenEdit.current?.getBoundingClientRect() ?? null,
        caption: refs.caption.current?.getBoundingClientRect() ?? null,
        participant: refs.participant.current?.getBoundingClientRect() ?? null,
        chatting: refs.chatting.current?.getBoundingClientRect() ?? null,
      });
    };

    const timeoutId = setTimeout(updatePositions, 100);
    window.addEventListener('resize', updatePositions);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', updatePositions);
    };
  }, [refs]);

  return positions;
};
