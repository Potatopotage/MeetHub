import { useState, useEffect } from 'react';
import type { CommentListContent, CommentDetail } from '../../types/report';

/**
 * (임시 데이터) 특정 스크립트의 댓글 목록을 조회하는 커스텀 훅
 * @param scriptId - 댓글을 조회할 스크립트 ID
 * @param enabled - true일 때만 API를 호출 (댓글 창 열기)
 */
function useScriptComments(scriptId: string, enabled: boolean) {
  const [data, setData] = useState<CommentListContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    if (enabled && !data && !isLoading) {
      setIsLoading(true);
      setError(null);
      console.log(`[Mock API] 스크립트 ${scriptId}의 댓글을 불러옵니다...`);

      setTimeout(() => {
        try {
          const mockComments: CommentDetail[] = [
            {
              id: 101,
              userId: 1,
              isSolved: false,
              content: `[Mock] 스크립트 ${scriptId}에 대한 첫 번째 테스트 댓글입니다.  Lorem ipsum dolor sit amet.`,
              createdAt: '2025-10-30T13:30:00.123Z',
              updatedAt: '2025-10-30T13:30:00.123Z',
            },
            {
              id: 102,
              userId: 2,
              isSolved: true,
              content: `[Mock] 두 번째 댓글입니다. 이 문제는 해결되었습니다.`,
              createdAt: '2025-10-30T13:31:00.123Z',
              updatedAt: '2025-10-30T13:31:00.123Z',
            },
          ];

          const mockData: CommentListContent = {
            comments: mockComments,
          };

          setData(mockData);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      }, 800);
    }
  }, [scriptId, enabled]);

  const refetch = () => {
    console.log(`[Mock API] 스크립트 ${scriptId} 댓글 새로고침...`);
    setData(null);
    setIsLoading(true);
  };

  return { data, isLoading, error, refetch };
}

export default useScriptComments;
