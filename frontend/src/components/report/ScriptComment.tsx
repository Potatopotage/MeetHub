import React from 'react';
import type { CommentDetail } from '../../types/report';

// 댓글 작성 폼 컴포넌트 뼈대
function CommentInput({ scriptId }: { scriptId: string }) {
  // const { createComment, isCreating } = useCreateComment();
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const content = (e.target as HTMLFormElement).comment.value;
    // createComment({ scriptId, content });
    console.log('New comment:', { scriptId, content });
    (e.target as HTMLFormElement).reset();
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type='text'
        name='comment'
        placeholder='댓글 작성...'
        className='w-full rounded border border-gray-300 p-2 text-sm'
        autoComplete='off'
      />
      <button
        type='submit'
        className='mt-2 w-full rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700'
      >
        등록
      </button>
    </form>
  );
}

interface ScriptCommentProps {
  scriptId: string;
  comments: CommentDetail[];
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
  // onCommentPosted?: () => void; // 새 댓글 작성 후 목록 새로고침 콜백
}

/**
 * 스크립트 항목 옆에 뜨는 플로팅 댓글 스레드 UI
 * (Tailwind CSS 기준)
 */
function ScriptComment({
  scriptId,
  comments,
  isLoading,
  error,
  onClose,
}: ScriptCommentProps) {
  const renderContent = () => {
    if (isLoading) {
      return <p className='p-4 text-sm text-gray-500'>댓글 로딩 중...</p>;
    }
    if (error) {
      return <p className='p-4 text-sm text-red-500'>오류: {error}</p>;
    }
    if (comments.length === 0) {
      return <p className='p-4 text-sm text-gray-500'>아직 댓글이 없습니다.</p>;
    }

    return (
      <div className='space-y-3 p-4'>
        {comments.map((comment) => (
          <div key={comment.id} className='text-sm'>
            <p className='font-semibold text-gray-800'>
              사용자 {comment.userId}
              <span className='ml-2 text-xs font-normal text-gray-400'>
                {new Date(comment.createdAt).toLocaleString()}
              </span>
            </p>
            <p className='mt-1 break-words text-gray-700'>{comment.content}</p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className='absolute left-full top-0 z-10 ml-4 w-80 rounded-lg border border-gray-200 bg-white shadow-xl'
      onClick={(e) => e.stopPropagation()}
    >
      <div className='flex items-center justify-between border-b border-gray-200 p-3'>
        <h3 className='text-sm font-semibold'>댓글 스레드</h3>
        <button
          onClick={onClose}
          className='rounded p-1 text-gray-400 hover:bg-gray-100'
          aria-label='닫기'
        >
          {/* 임시 닫기 아이콘 */}
          <svg
            xmlns='http://www.w3.org/2000/svg'
            width='16'
            height='16'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <line x1='18' y1='6' x2='6' y2='18'></line>
            <line x1='6' y1='6' x2='18' y2='18'></line>
          </svg>
        </button>
      </div>

      <div className='max-h-60 overflow-y-auto'>{renderContent()}</div>

      <div className='border-t border-gray-200 p-3'>
        <CommentInput
          scriptId={scriptId}
          // onCommentPosted={onCommentPosted}
        />
      </div>
    </div>
  );
}

export default ScriptComment;
