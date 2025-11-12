import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ScriptItemDetail, CommentDetail } from '../../types/report';
import useEditComment from '../../hooks/report/useEditComment';
import useDeleteComment from '../../hooks/report/useDeleteComment';
import useSolveComment from '../../hooks/report/useSolveComment';
import { Trash2, CheckCircle2, ArrowUp } from 'lucide-react';

type CommentPopoverProps = {
  target: { script: ScriptItemDetail; rect: DOMRect };
  onClose: () => void;
  comments: CommentDetail[];
  onSubmit?: (content: string) => Promise<void> | void;
  submitting?: boolean;
  reportId: string;
  isReadOnly?: boolean;
};

function CommentPopover({
  target,
  onClose,
  comments,
  onSubmit,
  submitting,
  reportId,
  isReadOnly = false,
}: CommentPopoverProps) {
  // 뷰포트 기준 위치 (오른쪽 8px 벌리고, 화면 밖 안나가게 보정)
  const left = Math.min(target.rect.right + 25, window.innerWidth - 340);
  const top = Math.min(target.rect.top, window.innerHeight - 300);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const { editComment } = useEditComment();
  const { deleteComment } = useDeleteComment();
  const { editSolveComment } = useSolveComment();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [localComments, setLocalComments] = useState<CommentDetail[]>(comments);

  useEffect(() => {
    setLocalComments(comments);
  }, [comments]);

  // 리사이즈 / ESC 키로 닫기 (전역 스크롤은 닫지 않음)
  useEffect(() => {
    const handleResize = () => onClose();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    // UI 편집 모드일 때 자동 포커스/자동 높이
    if (editingId && textareaRef.current) {
      const el = textareaRef.current;
      el.focus();
      el.selectionStart = el.value.length;
      el.selectionEnd = el.value.length;
      el.style.height = '0px';
      el.style.height = el.scrollHeight + 'px';
    }
  }, [editingId, draft]);

  const handleStartEdit = (c: CommentDetail) => {
    setEditingId(c.id);
    setDraft(c.content);
  };

  const commitEdit = async () => {
    if (!editingId) return;
    const next = draft.trim();
    const prev = localComments.find((c) => c.id === editingId)?.content.trim();
    if (next === prev) {
      setEditingId(null);
      return;
    }
    const ok = await editComment(Number(reportId), editingId, draft);
    if (ok) {
      setLocalComments((list) =>
        list.map((c) => (c.id === editingId ? { ...c, content: draft } : c))
      );
    }
    setEditingId(null);
  };

  const handleDeleteComment = async (commentId: number) => {
    const ok = await deleteComment(Number(reportId), commentId);
    if (ok) {
      setLocalComments((list) => {
        const next = list.filter((c) => c.id !== commentId);
        if (next.length === 0) {
          try {
            window.dispatchEvent(
              new CustomEvent('script-comment-removed', {
                detail: { reportId, scriptId: String(target.script.id) },
              })
            );
          } catch {}
        }
        return next;
      });
    }
  };

  const handleToggleSolved = async (comment: CommentDetail) => {
    const nextSolved = !comment.isSolved;
    const ok = await editSolveComment(Number(reportId), comment.id, nextSolved);
    if (ok) {
      setLocalComments((list) =>
        list.map((c) =>
          c.id === comment.id ? { ...c, isSolved: nextSolved } : c
        )
      );
    }
  };

  return createPortal(
    <div className='fixed inset-0 z-[100]' onClick={onClose}>
      <div className='absolute inset-0 bg-transparent' />
      <div
        className='absolute w-80 rounded-lg border border-gray-200 bg-white shadow-xl'
        style={{ left, top }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className='flex items-center justify-between border-b border-gray-200 px-3 py-2'>
          <h2 className='text-md font-semibold'>댓글</h2>
          <button
            onClick={onClose}
            className='rounded p-1 text-sm text-gray-500 hover:bg-gray-100'
          >
            닫기
          </button>
        </div>

        <div className='max-h-60 space-y-3 overflow-y-auto px-2 py-2'>
          {localComments.length === 0 ? (
            <div className='flex items-center justify-center rounded-md py-6'>
              <p className='text-sm font-medium text-gray-500'>
                아직 댓글이 없습니다.
              </p>
            </div>
          ) : (
            localComments.map((c) => (
              <div key={c.id} className='rounded-md p-1 text-sm'>
                <div className='flex items-start justify-between'>
                  <p className='font-semibold text-gray-800'>
                    {c.userName}   
                    <span className='ml-2 text-xs font-normal text-gray-400'>
                      {new Date(c.createdAt).toLocaleString('ko-KR', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })}
                    </span>
                  </p>
                  <div className='flex items-center gap-1'>
                    <button
                      type='button'
                      className={`rounded p-1 ${c.isSolved ? 'text-green-600' : 'text-gray-400'} ${isReadOnly ? '' : c.isSolved ? 'hover:bg-green-50' : 'hover:bg-gray-100'}`}
                      aria-label={c.isSolved ? '해결됨 해제' : '해결로 표시'}
                      title={c.isSolved ? '해결됨 해제' : '해결로 표시'}
                      onClick={() => {
                        if (isReadOnly) return;
                        void handleToggleSolved(c);
                      }}
                      disabled={isReadOnly}
                    >
                      <CheckCircle2 className='h-4 w-4' />
                    </button>
                    {!isReadOnly && (
                      <button
                        type='button'
                        className='rounded p-1 text-gray-400 hover:bg-red-50'
                        aria-label='댓글 삭제'
                        title='삭제'
                        onClick={() => {
                          if (isReadOnly) return;
                          void handleDeleteComment(c.id);
                        }}
                      >
                        <Trash2 className='h-4 w-4' />
                      </button>
                    )}
                  </div>
                </div>
                {editingId === c.id ? (
                  <textarea
                    ref={textareaRef}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onInput={(e) => {
                      const el = e.currentTarget;
                      el.style.height = '0px';
                      el.style.height = el.scrollHeight + 'px';
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        setEditingId(null);
                        setDraft(c.content);
                      }
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (!isReadOnly) void commitEdit();
                      }
                    }}
                    onBlur={() => {
                      if (!isReadOnly) void commitEdit();
                    }}
                    className='mt-1 w-full resize-none overflow-hidden rounded border border-gray-200 bg-white p-2 text-sm text-gray-800 outline-none focus:border-blue-400'
                    rows={1}
                  />
                ) : (
                  <p className='mt-1 break-words text-gray-700'>
                    <span
                      onClick={
                        !isReadOnly ? () => handleStartEdit(c) : undefined
                      }
                      className='cursor-text'
                    >
                      {c.content}
                    </span>
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {!isReadOnly && (
          <div className='border-t border-gray-100 p-3'>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!onSubmit || isReadOnly) return;
                const f = e.target as HTMLFormElement;
                const input = f.elements.namedItem(
                  'comment'
                ) as HTMLInputElement;
                const content = input.value.trim();
                if (!content) return;
                await onSubmit(content);
                f.reset();
              }}
              className='flex items-center gap-2'
            >
              <input
                name='comment'
                placeholder='댓글 작성...'
                className='flex-1 rounded border border-gray-200 p-2 text-sm'
                disabled={submitting || isReadOnly}
              />
              <button
                className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded rounded-lg border border-gray-200 bg-primary-color transition-colors hover:bg-cyan-700 disabled:opacity-50'
                disabled={submitting || isReadOnly}
              >
                {submitting ? (
                  <span className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
                ) : (
                  <ArrowUp size={18} className='text-white' />
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

export default CommentPopover;
