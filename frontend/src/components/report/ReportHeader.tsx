interface ReportHeaderProps {
  title: string;
  presenter: string;
  date: string;
  duration: string;
  isSharing: boolean;
  onShareClick: () => void;
}

const ReportHeader = ({
  title,
  presenter,
  date,
  duration,
  isSharing,
  onShareClick,
}: ReportHeaderProps) => {
  return (
    <div className='mb-6 flex items-center justify-between'>
      <div>
        <h1 className='text-3xl font-bold'>{title}</h1>
        <p className='mt-1 text-sm text-gray-500'>
          발표자: {presenter} • {date} • {duration}
        </p>
      </div>
      <button
        onClick={onShareClick}
        disabled={isSharing}
        className='rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50'
      >
        {isSharing ? '공유 중...' : '공유'}
      </button>
    </div>
  );
};

export default ReportHeader;
