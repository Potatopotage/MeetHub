import { useState } from 'react';
import { editScript as editScriptApi } from '../../api/reportService';
import { useToast } from '../common/useToast';

/**
 * 개별 스크립트(content) 수정 API 호출 훅
 */
function useEditScript() {
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showSuccess, showError } = useToast();

  async function editScript(
    reportId: number,
    scriptId: number,
    content: string
  ) {
    setIsEditing(true);
    setError(null);
    try {
      const response = await editScriptApi(reportId, scriptId, content);
      if (response.success) {
        showSuccess('스크립트가 수정되었습니다.');
        return true;
      }
      throw new Error(response.message || '스크립트 수정에 실패했습니다.');
    } catch (err: any) {
      const msg = (err as any)?.response?.data?.message;
      const fallback = err?.message || '스크립트 수정에 실패했습니다.';
      setError(msg || fallback);
      showError(msg || fallback);
      return false;
    } finally {
      setIsEditing(false);
    }
  }

  return { editScript, isEditing, error };
}

export default useEditScript;
