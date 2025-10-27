import type { Comment } from '../../types/report';

interface ReportAnalysisProps {
  keywords: string[];
  summary: string;
  comments: Comment[];
}

const ReportAnalysis = ({
  keywords,
  summary,
  comments,
}: ReportAnalysisProps) => {
  return (
    <div className='mx-3 space-y-6 lg:col-span-1'>
      {/* 키워드 */}
      <h2 className='mb-2 text-2xl font-semibold'>키워드</h2>
      <div className='flex flex-wrap gap-2'>
        {keywords.map((k, i) => (
          <span
            key={i}
            className='rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800'
          >
            {k}
          </span>
        ))}
      </div>

      {/* 요약 */}
      <h2 className='mb-2 text-2xl font-semibold'>요약</h2>
      <p className='text-sm leading-relaxed text-gray-700'>{summary}</p>

      {/* 댓글 */}
      <button className='mb-2 flex w-full items-center justify-between'>
        <h2 className='text-2xl font-semibold'>댓글</h2>
      </button>
      <div className='space-y-2'>
        {comments.map((comment, index) => (
          <div key={index} className='rounded-lg bg-gray-100 p-3 text-sm'>
            <span className='font-semibold text-gray-600'>{comment.time}</span>
            <p className='mt-1 text-gray-800'>{comment.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportAnalysis;
