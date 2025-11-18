import { FolderPlus, ArrowDown, ArrowUp } from 'lucide-react';
import type { SortKey } from '../../types/FileList';

interface FileListHeaderProps {
  sortSelections: Record<SortKey, string>;
  onSortChange: (key: SortKey, value: string) => void;
  onCreateFolder: () => void;
}

const FileListHeader = ({
  sortSelections,
  onSortChange,
  onCreateFolder,
}: FileListHeaderProps) => {
  return (
    <>
      <div className='mb-2 flex items-center justify-between px-2'>
        {/* 제목 */}
        <div className='flex items-center gap-3'>
          <h1 className='text-xl font-semibold md:text-2xl'>나의 회의록</h1>
        </div>
      </div>

      <div className='mb-1 flex items-center text-sm font-semibold text-gray-500'>
        <div className='flex-1 pl-2'>이름</div>

        <div
          className='hidden w-40 cursor-pointer items-center justify-start pl-3 sm:flex'
          onClick={() =>
            onSortChange(
              'time',
              sortSelections.time === '최신순' ? '오래된순' : '최신순'
            )
          }
        >
          생성 날짜
          {sortSelections.time === '최신순' && (
            <ArrowDown
              size={15}
              strokeWidth={3}
              className='ml-1 text-gray-500'
              aria-label='내림차순 (최신순) 정렬됨'
            />
          )}
          {sortSelections.time === '오래된순' && (
            <ArrowUp
              size={15}
              strokeWidth={3}
              className='ml-1 text-gray-500'
              aria-label='오름차순 (오래된순) 정렬됨'
            />
          )}
        </div>
        <button
          onClick={onCreateFolder}
          aria-label='새 폴더'
          className='inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300/40'
          title='새 폴더'
        >
          <FolderPlus size={18} className='shrink-0' />
        </button>
      </div>
      <hr className='mb-2 border-gray-300' />
    </>
  );
};

export default FileListHeader;
