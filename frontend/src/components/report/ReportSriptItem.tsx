import type { ScriptItemDetail } from '../../types/report';
import { useEffect, useRef, useState } from 'react';
import useEditScript from '../../hooks/report/useEditScript';
import { MessageSquareDot, MessageSquarePlus } from 'lucide-react';

const formatSecToTime = (sec: number) => {
  const safeSec = Math.max(0, sec);
  const minutes = Math.floor(safeSec / 60);
  const seconds = Math.floor(safeSec % 60);
  return `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;
};

interface ReportScriptItemProps {
  script: ScriptItemDetail;
  onScriptClick: (startTimeInMs: number) => void;
  onOpenComments: (payload: {
    script: ScriptItemDetail;
    rect: DOMRect;
  }) => void;
  activeScriptId?: number;
  reportId: string;
  disableAutoScroll?: boolean;
  isReadOnly?: boolean;
}

function ReportScriptItem({
  script,
  onScriptClick,
  onOpenComments,
  activeScriptId,
  reportId,
  disableAutoScroll = true,
  isReadOnly = false,
}: ReportScriptItemProps) {
  const isActive = activeScriptId === script.id;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [currentContent, setCurrentContent] = useState(script.content);
  const [draftContent, setDraftContent] = useState(script.content);
  const [hasCommentsLocal, setHasCommentsLocal] = useState(script.hasComments);
  const { editScript } = useEditScript();
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (disableAutoScroll) return;
    if (isActive) {
      containerRef.current?.scrollIntoView({
        block: 'center',
        behavior: 'smooth',
      });
    }
  }, [isActive, disableAutoScroll]);

useEffect(() => {
  if (isEditing && textareaRef.current) {
    const el = textareaRef.current;
    el.focus();
    el.selectionStart = el.value.length;
    el.selectionEnd = el.value.length;
    el.style.height = '0px';
    el.style.height = el.scrollHeight + 'px';
  }
}, [isEditing]);

  useEffect(() => {
    setCurrentContent(script.content);
    setDraftContent(script.content);
    setHasCommentsLocal(script.hasComments);
  }, [script.id]);

  useEffect(() => {
    const onAdded = (e: any) => {
      const detail = e?.detail;
      if (!detail) return;
      const sameReport = String(detail.reportId) === String(reportId);
      const sameScript = String(detail.scriptId) === String(script.id);
      if (sameReport && sameScript) {
        setHasCommentsLocal(true);
      }
    };
    window.addEventListener('script-comment-added', onAdded);
    return () => window.removeEventListener('script-comment-added', onAdded);
  }, [reportId, script.id]);

  useEffect(() => {
    const onRemoved = (e: any) => {
      const detail = e?.detail;
      if (!detail) return;
      const sameReport = String(detail.reportId) === String(reportId);
      const sameScript = String(detail.scriptId) === String(script.id);
      if (sameReport && sameScript) {
        setHasCommentsLocal(false);
      }
    };
    window.addEventListener('script-comment-removed', onRemoved);
    return () =>
      window.removeEventListener('script-comment-removed', onRemoved);
  }, [reportId, script.id]);
  const handleCardClick = () => {
    // 카드 전체 클릭 → 비디오 시간 이동
    onScriptClick(script.startTime);
  };

  const handleOpenComments = (e: React.MouseEvent<HTMLButtonElement>) => {
    // 버튼 클릭 시 카드 클릭 전파 막기
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    onOpenComments({ script, rect });
  };

  const handleStartEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDraftContent(currentContent);
    setIsEditing(true);
  };

  const handleTextareaKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsEditing(false);
      setDraftContent(currentContent);
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // void commitEdit();
      e.currentTarget.blur();
    }
  };

  const commitEdit = async () => {
    if (isSubmittingRef.current) return;
    const next = draftContent.trim();
    const prev = currentContent.trim();
    if (next === prev) {
      setIsEditing(false);
      return;
    }
    isSubmittingRef.current = true;
    try {
      await editScript(Number(reportId), script.id, draftContent);
      setCurrentContent(draftContent);
    } finally {
      isSubmittingRef.current = false;
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={containerRef}
      data-script-id={script.id}
      role='button'
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
        }
      }}
      className={`cursor-pointer rounded-lg py-3.5 transition-colors ${
        isActive ? '' : 'hover:bg-gray-100'
      }`}
      title='클릭하면 해당 시점으로 이동합니다'
    >
      {/* 상단 행: 좌측(화자/시간) ↔ 우측(댓글 아이콘) */}
      <div className='flex items-center justify-between px-1'>
        <p className='text-sm font-semibold text-gray-800'>
          {script.speaker}
          <span className='ml-2 text-xs font-normal text-gray-500'>
            {formatSecToTime(script.startTime)}
          </span>
        </p>

        <div className='flex items-center'>
          {hasCommentsLocal ? (
            <button
              type='button'
              onClick={handleOpenComments}
              className='rounded p-1 text-blue-600 hover:bg-blue-50'
              aria-label={`스크립트 #${script.id} 댓글 보기`}
              title='댓글 보기'
            >
              <MessageSquareDot className='h-4 w-4' />
            </button>
          ) : (
            !isReadOnly && (
              <button
                type='button'
                onClick={handleOpenComments}
                className='rounded p-1 text-gray-600 hover:bg-gray-50'
                aria-label={`스크립트 #${script.id} 댓글 작성`}
                title='댓글 작성'
              >
                <MessageSquarePlus className='h-4 w-4' />
              </button>
            )
          )}
        </div>
      </div>

      {/* 본문 */}
      {isEditing ? (
        <textarea
          ref={textareaRef}
          value={draftContent}
          onChange={(e) => setDraftContent(e.target.value)}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = '0px';
            el.style.height = el.scrollHeight + 'px';
          }}
          onKeyDown={handleTextareaKeyDown}
          onClick={(e) => e.stopPropagation()}
          onBlur={() => {
            void commitEdit();
          }}
          className='mt-1 w-full resize-none overflow-hidden rounded border border-gray-200 bg-white p-2 text-[15.5px] text-gray-800 outline-none focus:border-blue-400'
          rows={1}
        />
      ) : (
        <div className={`mt-1 text-gray-700`}>
          {isActive ? (
            <div
              onClick={isReadOnly ? undefined : handleStartEdit}
              className='text-md inline-block cursor-text rounded bg-yellow-200 px-1 py-0.5'
            >
              {currentContent}
            </div>
          ) : (
            <div
              onClick={isReadOnly ? undefined : handleStartEdit}
              className='text-md px-1 py-0.5'
            >
              {currentContent}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ReportScriptItem;
