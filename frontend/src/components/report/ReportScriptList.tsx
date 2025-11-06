import { useRef } from 'react';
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
  // React.Ref<HTMLDivElement>는 콜백 ref, MutableRefObject, RefObject를 모두 허용
  containerRef?: React.Ref<HTMLDivElement>;
}

function ReportScriptList(props: Readonly<ReportScriptListProps>) {
  const {
    scripts,
    error,
    onScriptClick,
    // 다음 두 값은 상위에서 제어되며 현재 리스트 내부에서는 사용하지 않음
    onLoadMore: _onLoadMore,
    hasMore: _hasMore,
    onOpenComments,
    activeScriptId,
    reportId,
    containerRef,
  } = props;
  const listRef = useRef<HTMLDivElement | null>(null);
  if (error) {
    return <div className='p-6 text-red-500'>스크립트 로딩 실패: {error}</div>;
  }

  return (
    <div className='p-2'>
      <h2 className='mb-4 text-2xl font-semibold'>회의 기록</h2>

      {/* 스크립트 목록 */}
      <div
        ref={containerRef ?? listRef}
        className='flex max-h-96 flex-col gap-4 overflow-y-auto pr-2'
      >
        {scripts.map((script) => (
          <ReportScriptItem
            key={script.id}
            script={script}
            onScriptClick={onScriptClick}
            onOpenComments={onOpenComments}
            activeScriptId={activeScriptId}
            reportId={reportId}
          />
        ))}
      </div>
    </div>
  );
}

export default ReportScriptList;
