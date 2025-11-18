import { useMemo } from 'react';
import type { HighlightPositions } from './useHighlightPositions';

export interface TutorialStep {
  title: string;
  content: string;
  highlightStyle: React.CSSProperties;
  lineStartPosition?: 'top' | 'bottom'; // 점선 시작점 위치: 'top' (상단 중앙) 또는 'bottom' (하단 중앙)
  modalPosition?: {
    top?: string | number;
    bottom?: string | number;
    left?: string | number;
    right?: string | number;
  };
}

const createHighlightStyle = (rect: DOMRect | null): React.CSSProperties => ({
  position: 'absolute',
  top: rect ? rect.top + window.scrollY - 5 : 0,
  left: rect ? rect.left + window.scrollX - 5 : 0,
  width: rect ? rect.width + 10 : 0,
  height: rect ? rect.height + 10 : 0,
  borderRadius: '5px',
  pointerEvents: 'none',
});

// 하이라이트 박스 하단 중앙 좌표를 계산하는 함수 (highlightStyle에서 좌표 추출)
export const getHighlightBottomCenter = (highlightStyle: React.CSSProperties): { x: number; y: number } => {
  const left = typeof highlightStyle.left === 'number' 
    ? highlightStyle.left 
    : parseFloat(String(highlightStyle.left)) || 0;
  const top = typeof highlightStyle.top === 'number' 
    ? highlightStyle.top 
    : parseFloat(String(highlightStyle.top)) || 0;
  const width = typeof highlightStyle.width === 'number' 
    ? highlightStyle.width 
    : parseFloat(String(highlightStyle.width)) || 0;
  const height = typeof highlightStyle.height === 'number' 
    ? highlightStyle.height 
    : parseFloat(String(highlightStyle.height)) || 0;
  
  return {
    x: left + width / 2,  // 가로 중앙
    y: top + height,      // 하단
  };
};
const createHighlightStyleBottom = (rect: DOMRect | null): React.CSSProperties => ({
  position: 'absolute',
  top: rect ? rect.top + window.scrollY - 5: 0,
  left: rect ? rect.left + window.scrollX - 5 : 0,
  width: rect ? rect.width + 10 : 0,
  height: rect ? rect.height + 10 : 0,
  borderRadius: '5px',
  pointerEvents: 'none',
});

export const useTutorialSteps = (
  positions: HighlightPositions,
  isHost: boolean
): TutorialStep[] => {
  const hostSteps = useMemo(
    () => [
      {
        title: '녹화',
        content: '화면을 녹화해 회의록으로 만들 수 있습니다',
        highlightStyle: createHighlightStyle(positions.record),
        modalPosition: { bottom: 80, left: 20 },
      },
      {
        title: '화면 공유',
        content: '화면을 공유해 회의를 진행하세요',
        highlightStyle: createHighlightStyle(positions.screen),
        modalPosition: { bottom: 80, left: 20 },
      },
      {
        title: '자막',
        content: '자막을 사용해 회의를 진행해 보세요',
        highlightStyle: createHighlightStyle(positions.caption),
        modalPosition: { bottom: 80, left: 20 },
      },
      {
        title: '화면 편집',
        content: '공유된 화면을 편집해 진행해 보세요',
        highlightStyle: createHighlightStyleBottom(positions.screenEdit),
        lineStartPosition: 'bottom' as const, // 하단 중앙에서 시작
        modalPosition: { top: 60, right: 20 },
      },
      {
        title: '요약',
        content: '잠시 놓쳤나요? 요약을 확인해 보세요',
        highlightStyle: createHighlightStyle(positions.summary),
        modalPosition: { top: 60, right: 20 },
      },
      {
        title: '참가자',
        content: '회의 참가자 목록을 확인해 보세요',
        highlightStyle: createHighlightStyle(positions.participant),
        modalPosition: { top: 60, right: 20 },
      },
      {
        title: '채팅',
        content: '참가자들과 채팅으로 소통할 수 있어요',
        highlightStyle: createHighlightStyle(positions.chatting),
        modalPosition: { top: 60, right: 20 },
      },
    ],
    [positions]
  );

  const guestSteps = useMemo(
    () => [
      {
        title: '자막',
        content: '자막을 사용해 회의를 진행해 보세요',
        highlightStyle: createHighlightStyle(positions.caption),
        modalPosition: { bottom: 80, left: 20 },
      },
      {
        title: '요약',
        content: '잠시 놓쳤나요? 요약을 확인해 보세요',
        highlightStyle: createHighlightStyle(positions.summary),
        modalPosition: { top: 60, right: 20 },
      },
      {
        title: '참가자',
        content: '회의 참가자 목록을 확인해 보세요',
        highlightStyle: createHighlightStyle(positions.participant),
        modalPosition: { top: 60, right: 20 },
      },
      {
        title: '채팅',
        content: '참가자들과 채팅으로 소통할 수 있어요',
        highlightStyle: createHighlightStyle(positions.chatting),
        modalPosition: { top: 60, right: 20 },
      },
    ],
    [positions]
  );

  return isHost ? hostSteps : guestSteps;
};
