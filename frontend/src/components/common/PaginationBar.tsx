interface PaginationBarProps {
  totalPages: number;
  currentPage: number;
  isBusy: boolean;
  onGo: (page: number) => void;
}

export default function PaginationBar({
  totalPages,
  currentPage,
  isBusy,
  onGo,
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  // 5개 단위 페이지 그룹 계산
  const groupSize = 5;
  const currentGroup = Math.floor((currentPage - 1) / groupSize); // 0부터 시작
  const startPage = currentGroup * groupSize + 1;
  const endPage = Math.min(startPage + groupSize - 1, totalPages);

  const canPrevGroup = startPage > 1;
  const canNextGroup = endPage < totalPages;

  return (
    <div className='mt-4 flex justify-center'>
      <nav className='flex items-center gap-2'>
        {/* 이전 그룹 이동 */}
        <button
          onClick={() => onGo(startPage - groupSize)}
          disabled={!canPrevGroup || isBusy}
          className='inline-flex h-8 min-w-8 items-center justify-center rounded border border-gray-300 bg-white px-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50'
        >
          &lt;&lt;
        </button>

        {/* 개별 페이지 번호 */}
        {Array.from({ length: endPage - startPage + 1 }, (_, idx) => {
          const page = startPage + idx;
          const isActive = currentPage === page;
          return (
            <button
              key={page}
              onClick={() => onGo(page)}
              disabled={isActive || isBusy}
              className={`inline-flex h-8 min-w-8 items-center justify-center rounded border px-3 text-sm ${
                isActive
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              } disabled:opacity-60`}
            >
              {page}
            </button>
          );
        })}

        {/* 다음 그룹 이동 */}
        <button
          onClick={() => onGo(endPage + 1)}
          disabled={!canNextGroup || isBusy}
          className='inline-flex h-8 min-w-8 items-center justify-center rounded border border-gray-300 bg-white px-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50'
        >
          &gt;&gt;
        </button>
      </nav>
    </div>
  );
}
