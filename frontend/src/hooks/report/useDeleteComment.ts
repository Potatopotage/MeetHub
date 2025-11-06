import { useState } from 'react';
import { deleteComment as deleteCommentApi } from '../../api/reportService';
import { useToast } from '../common/useToast';

/**
 * 개별 댓글 삭제 API 호출 훅
 */
function useDeleteComment() {
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showSuccess, showError } = useToast();

  async function deleteComment(reportId: number, commentId: number) {
    setIsEditing(true);
    setError(null);
    try {
      const response = await deleteCommentApi(reportId, commentId);
      if (response.success) {
        showSuccess('댓글이 삭제되었습니다.');
        return true;
      }
      throw new Error(response.message || '댓글 삭제에 실패했습니다.');
    } catch (err: any) {
      const msg = (err as any)?.response?.data?.message;
      const fallback = err?.message || '댓글 삭제에 실패했습니다.';
      setError(msg || fallback);
      showError(msg || fallback);
      return false;
    } finally {
      setIsEditing(false);
    }
  }

  return { deleteComment, isEditing, error };
}

export default useDeleteComment;
