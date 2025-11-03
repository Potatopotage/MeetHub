import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
// import { shareReport } from '../../api/reportService';
import { useToastStore } from '../../store/useToastStore';
import useReportDetail from '../../hooks/report/useReportDetail';
import useReportScript from '../../hooks/report/useReportScript';
import useDeleteReport from '../../hooks/report/useDeleteReport';

import ReportHeader from './ReportHeader';
import ReportVideo from './ReportVideo';
import ReportAnalysis from './ReportAnalysis';
import ReportScriptList from './ReportScriptList';

import type { ScriptItemDetail, CommentDetail } from '../../types/report';
import { createPortal } from 'react-dom';

type OpenCommentsState = { script: ScriptItemDetail; rect: DOMRect } | null;

const DUMMY_COMMENTS: CommentDetail[] = [
  {
    id: 101,
    userId: 1,
    isSolved: false,
    content: '더미 댓글 #1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 102,
    userId: 2,
    isSolved: true,
    content: '더미 댓글 #2',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function CommentPopover({
  target,
  onClose,
  comments,
}: {
  target: { script: ScriptItemDetail; rect: DOMRect };
  onClose: () => void;
  comments: CommentDetail[];
}) {
  // 뷰포트 기준 위치 (오른쪽 8px 벌리고, 화면 밖 안나가게 보정)
  const left = Math.min(target.rect.right + 8, window.innerWidth - 340);
  const top = Math.min(target.rect.top, window.innerHeight - 300);

  // 스크롤/리사이즈 시 닫기 (간단 처리)
  useEffect(() => {
    const close = () => onClose();
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [onClose]);

  return createPortal(
    <div className='fixed inset-0 z-[100]' onClick={onClose}>
      <div className='absolute inset-0 bg-transparent' />
      <div
        className='absolute w-80 rounded-lg border border-gray-200 bg-white shadow-xl'
        style={{ left, top }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className='flex items-center justify-between border-b border-gray-200 p-3'>
          <h3 className='text-sm font-semibold'>
            댓글 — 스크립트 #{target.script.id}
          </h3>
          <button
            onClick={onClose}
            className='rounded p-1 text-gray-500 hover:bg-gray-100'
          >
            닫기
          </button>
        </div>

        <div className='max-h-60 space-y-3 overflow-y-auto p-3'>
          {comments.length === 0 ? (
            <p className='text-sm text-gray-500'>아직 댓글이 없습니다.</p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className='text-sm'>
                <p className='font-semibold text-gray-800'>
                  사용자 {c.userId}
                  <span className='ml-2 text-xs font-normal text-gray-400'>
                    {new Date(c.createdAt).toLocaleString()}
                  </span>
                </p>
                <p className='mt-1 break-words text-gray-700'>{c.content}</p>
              </div>
            ))
          )}
        </div>

        <div className='border-t border-gray-200 p-3'>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.target as HTMLFormElement;
              const content = (
                f.elements.namedItem('comment') as HTMLInputElement
              ).value;
              console.log('post comment', {
                scriptId: target.script.id,
                content,
              });
              f.reset();
            }}
          >
            <input
              name='comment'
              placeholder='댓글 작성...'
              className='w-full rounded border border-gray-300 p-2 text-sm'
            />
            <button className='mt-2 w-full rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700'>
              등록
            </button>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
}

// duration(초)을 "O분 O초" 문자열로 변환
const formatDuration = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) return '0초';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes > 0) {
    return `${minutes}분 ${remainingSeconds}초`;
  }
  return `${remainingSeconds}초`;
};

const ReportDetail = () => {
  const { meetingId } = useParams<{ meetingId: string }>();
  const [openComments, setOpenComments] = useState<OpenCommentsState>(null);

  const {
    data: reportData,
    isLoading: isLoadingDetail,
    error: detailError,
  } = useReportDetail(meetingId);

  const {
    data: scripts,
    isLoading: isLoadingTranscriptFirstPage,
    isFetchingNextPage: isLoadingTranscriptNextPage,
    error: transcriptError,
    loadNextPage,
    pageInfo,
  } = useReportScript(meetingId);

  const { deleteReport, isDeleting } = useDeleteReport();

  const [isSharing, setIsSharing] = useState(false);

  const addToast = useToastStore((state) => state.addToast);

  // 비디오 시간 이동 상태
  const [jumpTime, setJumpTime] = useState<number | null>(null);

  const isLoading = isLoadingDetail || isLoadingTranscriptFirstPage;
  const error = detailError || transcriptError;

  // 로딩 및 에러 UI
  if (isLoading) {
    return <div className='p-8'>로딩 중...</div>;
  }

  if (error) {
    if (transcriptError && reportData) {
      console.error('스크립트 로딩 실패:', transcriptError);
    } else {
      return <div className='p-8 text-red-500'>에러: {error}</div>;
    }
  }

  if (!reportData) {
    return <div className='p-8'>리포트 데이터를 찾을 수 없습니다.</div>;
  }

  // 삭제 버튼 핸들러 (헤더에서 사용)
  const handleDeleteClick = async () => {
    if (!meetingId || isDeleting) return;

    await deleteReport(meetingId);
  };

  // 링크 공유 버튼 핸들러
  const handleShareClick = async () => {
    if (!meetingId) {
      addToast({ type: 'error', message: '미팅 ID를 찾을 수 없습니다.' });
      return;
    }
    if (isSharing) return;
    if (!navigator.clipboard) {
      addToast({
        type: 'error',
        message: '이 브라우저에서는 클립보드 복사를 지원하지 않습니다.',
      });
      return;
    }

    setIsSharing(true);
    try {
      // 추후 API 연동 예정
      // const response = await shareReport(meetingId);

      const mockApiCall = () =>
        new Promise<{ success: boolean; content: { shareUrl: string } }>(
          (resolve) => {
            setTimeout(() => {
              resolve({
                success: true,
                content: {
                  shareUrl: window.location.href,
                },
              });
            }, 500);
          }
        );

      const response = await mockApiCall();

      if (response.success && response.content) {
        await navigator.clipboard.writeText(response.content.shareUrl);
        addToast({
          message: '링크가 복사되었습니다.',
        });
      } else {
        addToast({
          type: 'error',
          message: '링크 공유에 실패했습니다.',
        });
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err.message || '알 수 없는 오류가 발생했습니다.',
      });
    } finally {
      setIsSharing(false);
    }
  };

  // 스크립트 클릭 핸들러
  const handleScriptClick = (startTimeInMs: number) => {
    setJumpTime(startTimeInMs / 1000);
  };

  return (
    <div className='flex-1 overflow-y-auto bg-gray-50 p-8'>
      <ReportHeader
        title={reportData.name}
        // presenter={reportData.presenter}
        date={new Date(reportData.createdAt).toLocaleString()}
        duration={formatDuration(reportData.duration)}
        isSharing={isSharing}
        onShareClick={handleShareClick}
        isDeleting={isDeleting}
        onDeleteClick={handleDeleteClick}
      />

      <div className='mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div className='lg:col-span-2'>
          {/* 비디오 뷰어 */}
          <ReportVideo
            videoUrl={reportData.videoUrl}
            title={reportData.name}
            jumpTime={jumpTime}
          />
        </div>

        {/* 요약/키워드 분석 */}
        <div className='lg:col-span-1 lg:row-span-2'>
          <ReportAnalysis
            reportId={meetingId!}
            initialKeywords={reportData.summary.keyword}
            initialSummary={reportData.summary.content}
          />
        </div>

        {/* 스크립트 리스트 */}
        <div className='lg:col-span-2'>
          <ReportScriptList
            scripts={scripts || []}
            isLoading={isLoadingTranscriptNextPage}
            // error={transcriptError}
            error={null}
            onScriptClick={handleScriptClick}
            onLoadMore={loadNextPage}
            hasMore={!pageInfo?.last}
            onOpenComments={(payload) => setOpenComments(payload)}
          />
        </div>
      </div>

      {openComments && (
        <CommentPopover
          target={openComments}
          onClose={() => setOpenComments(null)}
          comments={DUMMY_COMMENTS} // 실제로는 useScriptComments(openComments.script.id) 결과
        />
      )}
    </div>
  );
};

export default ReportDetail;
