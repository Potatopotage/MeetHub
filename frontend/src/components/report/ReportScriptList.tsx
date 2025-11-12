import { useEffect, useRef } from 'react';
import type { ScriptItemDetail } from '../../types/report';
import ReportScriptItem from './ReportSriptItem';

interface ReportScriptListProps {
  scripts: ScriptItemDetail[];
  isLoading: boolean;
  error: string | null;
  onScriptClick: (startTimeInMs: number) => void;
  onLoadMore: () => void;
  hasMore: boolean | undefined;
  onOpenComments: (payload: {
    script: ScriptItemDetail;
    rect: DOMRect;
  }) => void;
  activeScriptId?: number;
  reportId: string;
  containerRef?: React.Ref<HTMLDivElement>;
  isReadOnly?: boolean;
}

function ReportScriptList(props: Readonly<ReportScriptListProps>) {
  const {
    scripts,
    error,
    onScriptClick,
    onLoadMore,
    hasMore,
    onOpenComments,
    activeScriptId,
    reportId,
    // containerRef,
    isLoading,
    isReadOnly = false,
  } = props;

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sentinelRef.current) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry.isIntersecting) return;
        // 더 불러올 게 있고, 현재 로딩 중이 아닐 때만
        if (hasMore && !isLoading) {
          onLoadMore();
        }
      },
      {
        root: null,
        rootMargin: '0px 0px 400px 0px',
        threshold: 0,
      }
    );

    io.observe(sentinelRef.current);
    return () => io.disconnect();
  }, [hasMore, isLoading, onLoadMore]);

  if (error) {
    return <div className='p-6 text-red-500'>스크립트 로딩 실패: {error}</div>;
  }

  return (
    <div className='p-2'>
      <h2 className='mb-2 text-xl font-semibold sm:mb-4 sm:text-2xl'>
        회의 기록
      </h2>

      {/* 스크립트 목록 */}
      <div className='flex flex-col gap-2'>
        {scripts.map((script) => (
          <ReportScriptItem
            key={script.id}
            script={script}
            onScriptClick={onScriptClick}
            onOpenComments={onOpenComments}
            activeScriptId={activeScriptId}
            reportId={reportId}
            disableAutoScroll={true}
            isReadOnly={isReadOnly}
          />
        ))}

        {/* 센티널: 여기까지 내려오면 다음 페이지 요청 */}
        <div ref={sentinelRef} className='h-6' />

        {/* 로딩 상태 표시 */}
        {isLoading && (
          <div className='py-2 text-center text-sm text-gray-500'>
            불러오는 중...
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportScriptList;
