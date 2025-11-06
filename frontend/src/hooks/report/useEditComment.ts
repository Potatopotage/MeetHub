import { useState } from 'react';
import { editComment as editCommentApi } from '../../api/reportService';
import { useToast } from '../common/useToast';

/**
 * 개별 댓글(content) 수정 API 호출 훅
 */
function useEditComment() {
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showSuccess, showError } = useToast();

  async function editComment(
    reportId: number,
    commentId: number,
    content: string
  ) {
    setIsEditing(true);
    setError(null);
    try {
      const response = await editCommentApi(reportId, commentId, content);
      if (response.success) {
        showSuccess('댓글이 수정되었습니다.');
        return true;
      }
      throw new Error(response.message || '스크립트 수정에 실패했습니다.');
    } catch (err: any) {
      const msg = (err as any)?.response?.data?.message;
      const fallback = err?.message || '댓글 수정에 실패했습니다.';
      setError(msg || fallback);
      showError(msg || fallback);
      return false;
    } finally {
      setIsEditing(false);
    }
  }

  return { editComment, isEditing, error };
}

export default useEditComment;
