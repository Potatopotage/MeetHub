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
      <nav
        className='flex items-center gap-2'
        aria-label='페이지네이션'
      >
        {/* 공통 버튼 스타일 */}
        {(() => {
          const baseBtn =
            'inline-flex h-9 min-w-9 items-center justify-center rounded-md border text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-meethub-blue focus:ring-offset-2';
          const ghostBtn = 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50';
          const activeBtn = 'border-meethub-blue bg-meethub-blue text-white shadow-sm';
          const disabledCls = 'disabled:opacity-50 disabled:cursor-not-allowed';

          return (
            <>
              {/* 이전 그룹 이동 (버튼 아닌 텍스트 단독) */}
              {(!canPrevGroup || isBusy) ? (
                <span
                  aria-hidden='true'
                  className='select-none text-gray-300 text-xl'
                  title='이전 5페이지'
                >
                  «
                </span>
              ) : (
                <span
                  role='button'
                  tabIndex={0}
                  onClick={() => onGo(startPage - groupSize)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onGo(startPage - groupSize);
                    }
                  }}
                  className='cursor-pointer rounded px-1 text-meethub-blue text-xl focus:outline-none focus:ring-2 focus:ring-meethub-blue focus:ring-offset-2'
                  aria-label='이전 5페이지'
                  title='이전 5페이지'
                >
                  «
                </span>
              )}

              {/* 개별 페이지 번호 */}
              {Array.from({ length: endPage - startPage + 1 }, (_, idx) => {
                const page = startPage + idx;
                const isActive = currentPage === page;
                return (
                  <button
                    type='button'
                    key={page}
                    onClick={() => onGo(page)}
                    disabled={isActive || isBusy}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={`${page} 페이지`}
                    className={`${baseBtn} px-3 ${
                      isActive ? activeBtn : ghostBtn
                    } ${!isActive ? disabledCls : ''}`}
                    title={`${page} 페이지`}
                  >
                    <span>{page}</span>
                  </button>
                );
              })}

              {/* 다음 그룹 이동 (버튼 아닌 텍스트 단독) */}
              {(!canNextGroup || isBusy) ? (
                <span
                  aria-hidden='true'
                  className='select-none text-gray-300 text-xl'
                  title='다음 5페이지'
                >
                  »
                </span>
              ) : (
                <span
                  role='button'
                  tabIndex={0}
                  onClick={() => onGo(endPage + 1)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onGo(endPage + 1);
                    }
                  }}
                  className='cursor-pointer rounded px-1 text-meethub-blue text-xl focus:outline-none focus:ring-2 focus:ring-meethub-blue focus:ring-offset-2'
                  aria-label='다음 5페이지'
                  title='다음 5페이지'
                >
                  »
                </span>
              )}
            </>
          );
        })()}
      </nav>
    </div>
  );
}
