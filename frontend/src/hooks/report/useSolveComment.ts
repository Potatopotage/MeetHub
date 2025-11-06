import { useState } from 'react';
import { editCommentSolved as editCommentSolvedApi } from '../../api/reportService';

/**
 * 댓글 해결 여부 수정 API 호출 훅
 */
function useSolveComment() {
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function editSolveComment(
    reportId: number,
    commentId: number,
    isSolved: boolean
  ) {
    setIsEditing(true);
    setError(null);
    try {
      const response = await editCommentSolvedApi(
        reportId,
        commentId,
        isSolved
      );
      if (response.success) {
        return true;
      }
    } catch (err: any) {
      const msg = (err as any)?.response?.data?.message;
      const fallback = err?.message || '해결 여부 수정에 실패했습니다.';
      setError(msg || fallback);
      return false;
    } finally {
      setIsEditing(false);
    }
  }

  return { editSolveComment, isEditing, error };
}

export default useSolveComment;
