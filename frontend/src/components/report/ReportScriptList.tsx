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
}

function ReportScriptList({
  scripts,
  isLoading,
  error,
  onScriptClick,
  // onLoadMore,
  // hasMore,
  onOpenComments,
  activeScriptId,
}: ReportScriptListProps) {
  if (error) {
    return <div className='p-6 text-red-500'>스크립트 로딩 실패: {error}</div>;
  }

  return (
    <div className='p-2'>
      <h2 className='mb-4 text-2xl font-semibold'>회의 기록</h2>

      {/* 스크립트 목록 */}
      <div className='flex max-h-96 flex-col gap-4 overflow-y-auto pr-2'>
        {scripts.map((script) => (
          <ReportScriptItem
            key={script.id}
            script={script}
            onScriptClick={onScriptClick}
            onOpenComments={onOpenComments}
            activeScriptId={activeScriptId}
          />
        ))}
      </div>

      {isLoading && (
        <div className='mt-4 flex justify-center p-4'>
          <p>스크립트 로딩 중...</p>
        </div>
      )}
    </div>
  );
}

export default ReportScriptList;
