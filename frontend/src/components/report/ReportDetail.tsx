import { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useToastStore } from '../../store/useToastStore';
import useReportDetail from '../../hooks/report/useReportDetail';
import useReportScript from '../../hooks/report/useReportScript';
import useDeleteReport from '../../hooks/report/useDeleteReport';
import useScriptComments from '../../hooks/report/useScriptComments';

import ReportHeader from './ReportHeader';
import ReportVideo, { type ReportVideoRef } from './ReportVideo';
import ReportAnalysis from './ReportAnalysis';
import ReportScriptList from './ReportScriptList';
// import PaginationBar from '../common/PaginationBar';
import CommentPopover from './CommentPopover';
import ShareReportModal from './ShareReportModal';
import { useToast } from '../../hooks/common/useToast';
import { useShareReport } from '../../hooks/report/useShareReport';
import type { ScriptItemDetail } from '../../types/report';

type OpenCommentsState = { script: ScriptItemDetail; rect: DOMRect } | null;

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
  const navigate = useNavigate();

  const [openComments, setOpenComments] = useState<OpenCommentsState>(null);
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<ReportVideoRef | null>(null);

  const [activeScriptId, setActiveScriptId] = useState<number | undefined>(
    undefined
  );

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
    // goToPage,
  } = useReportScript(meetingId);

  const { deleteReport, isDeleting } = useDeleteReport();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { grant, isGranting } = useShareReport();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const addToast = useToastStore((state) => state.addToast);
  const { showSuccess, showError } = useToast();

  // 비디오 시간 이동 상태
  const [jumpTime, setJumpTime] = useState<number | null>(null);

  // 비디오 컨테이너 높이 상태
  const [videoHeight, setVideoHeight] = useState<number | null>(null);

  const isLoading = isLoadingDetail || isLoadingTranscriptFirstPage;
  const error = detailError || transcriptError;

  // 비디오 높이 변경 핸들러
  const handleVideoHeightChange = (height: number) => {
    setVideoHeight(height);
  };

  // 댓글 데이터 로딩 훅 (팝오버 열릴 때만 활성화)
  const commentsEnabled = !!openComments && !!meetingId;
  const openScriptId = openComments ? String(openComments.script.id) : '';
  const {
    data: commentData,
    addComment,
    isCreating,
  } = useScriptComments(meetingId ?? '', openScriptId, commentsEnabled);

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

  const isReadOnly =
    (reportData.permission as string | undefined)?.toUpperCase?.() === 'VIEWER';

  // 공유/삭제 버튼 표시 여부
  const permissionUpper = (
    reportData.permission as string | undefined
  )?.toUpperCase?.();
  const isEditorNotOwner =
    permissionUpper === 'EDITOR' && reportData.isOwner === false;
  const showShareAndDelete = !isReadOnly && !isEditorNotOwner;

  // 삭제 버튼 핸들러 (헤더에서 사용)
  const handleDeleteClick = async () => {
    if (!meetingId || isDeleting) return;
    setShowDeleteModal(true);
  };

  // 공유 버튼 클릭 시: 공유 모달 열기 (API 연동 없음)
  const handleShareClick = () => {
    if (!meetingId) {
      addToast({ type: 'error', message: '미팅 ID를 찾을 수 없습니다.' });
      return;
    }
    setIsShareModalOpen(true);
  };

  const handleShareSubmit = async (payload: {
    email: string;
    permission: 'VIEWER' | 'EDITOR';
  }) => {
    if (!meetingId || isGranting) return;
    try {
      await grant(meetingId, payload);
      showSuccess('공유가 완료되었습니다.');

      setIsShareModalOpen(false);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || '공유에 실패했습니다.';
      showError(msg);
    }
  };

  // 스크립트 클릭 핸들러
  const handleScriptClick = (startTimeSec: number) => {
    setJumpTime(startTimeSec);
    // if (videoContainerRef.current) {
    //   videoContainerRef.current.scrollIntoView({
    //     behavior: 'smooth',
    //     block: 'start',
    //   });
    // }
  };

  // 비디오 재생 시간 업데이트 → 스크립트 자동 동기화
  const handleVideoTimeUpdate = (currentTimeSec: number) => {
    if (!scripts || scripts.length === 0) return;

    // 현재 시간에 해당하는 스크립트 찾기
    const current = scripts
      .filter(
        (s) => s.startTime <= currentTimeSec && currentTimeSec < s.endTime
      )
      .sort((a, b) => b.startTime - a.startTime)[0]; // startTime이 큰 것(최근 것) 우선

    if (current && current.id !== activeScriptId) {
      setActiveScriptId(current.id);
    }
  };

  return (
    <div className='flex-1 overflow-y-auto bg-gray-50 p-4'>
      {/* 뒤로가기 버튼 */}
      <button
        onClick={() => navigate(-1)}
        className='mb-4 flex items-center gap-2 text-gray-600 transition-colors hover:text-gray-900'
        aria-label='뒤로가기'
      >
        <ChevronLeft className='h-6 w-6' />
      </button>

      <ReportHeader
        title={reportData.name}
        // presenter={reportData.presenter}
        date={new Date(reportData.createdAt).toLocaleString()}
        duration={formatDuration(reportData.duration)}
        isReadOnly={isReadOnly}
        showShareAndDelete={showShareAndDelete}
        isSharing={isGranting}
        onShareClick={handleShareClick}
        isDeleting={isDeleting}
        onDeleteClick={handleDeleteClick}
      />

      <div className='mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div className='lg:col-span-2' ref={videoContainerRef}>
          {/* 비디오 뷰어 */}
          <ReportVideo
            ref={videoRef}
            videoUrl={reportData.videoUrl}
            title={reportData.name}
            jumpTime={jumpTime}
            onTimeUpdate={handleVideoTimeUpdate}
            onHeightChange={handleVideoHeightChange}
          />
        </div>

        {/* 스크립트 리스트 */}
        <div className='lg:col-span-1 lg:row-span-2'>
          <ReportScriptList
            scripts={scripts || []}
            isLoading={isLoadingTranscriptNextPage}
            // error={transcriptError}
            error={null}
            onScriptClick={handleScriptClick}
            onLoadMore={loadNextPage}
            hasMore={!pageInfo?.last}
            onOpenComments={(payload) => setOpenComments(payload)}
            activeScriptId={openComments?.script.id ?? activeScriptId}
            reportId={meetingId!}
            containerRef={listContainerRef}
            isReadOnly={isReadOnly}
            height={videoHeight}
          />
        </div>

        {/* 요약/키워드 분석 */}
        <div className='lg:col-span-2 lg:-mt-4'>
          <ReportAnalysis
            reportId={meetingId!}
            initialKeywords={reportData.summary.keyword}
            initialSummary={reportData.summary.content}
            isReadOnly={isReadOnly}
          />
        </div>
      </div>

      {openComments && (
        <CommentPopover
          target={openComments}
          onClose={() => setOpenComments(null)}
          comments={commentData?.comments ?? []}
          onSubmit={isReadOnly ? undefined : addComment}
          submitting={isReadOnly ? true : isCreating}
          reportId={meetingId!}
          isReadOnly={isReadOnly}
        />
      )}

      <ShareReportModal
        open={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onSubmit={handleShareSubmit}
        submitting={isGranting}
        reportId={meetingId!}
      />

      {showDeleteModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <section className='border-meethub-blue m-6 w-full max-w-md rounded-2xl border bg-white p-8'>
            <div className='text-center'>
              <h3 className='mb-4 text-lg font-bold text-black'>회의록 삭제</h3>
              <p className='mb-6 text-gray-600'>
                정말로 삭제하시겠습니까?
                <br />
                삭제 후에는 복구할 수 없습니다.
              </p>
              <div className='flex space-x-3'>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className='flex-1 rounded-md bg-gray-300 px-6 py-3 font-medium text-black shadow-md transition-colors duration-200 hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-opacity-50'
                  disabled={isDeleting}
                >
                  취소
                </button>
                <button
                  onClick={async () => {
                    if (!meetingId || isDeleting) return;
                    const ok = await deleteReport(meetingId, {
                      skipConfirm: true,
                    });
                    if (ok) setShowDeleteModal(false);
                  }}
                  className='flex-1 rounded-md bg-red-500 px-6 py-3 font-medium text-white shadow-md transition-colors duration-200 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-opacity-50 disabled:opacity-70'
                  disabled={isDeleting}
                >
                  삭제하기
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default ReportDetail;
