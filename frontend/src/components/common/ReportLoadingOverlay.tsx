import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { useReportLoadingStore } from '../../store/useReportLoadingStore';

interface ReportLoadingOverlayProps {
  isVisible: boolean;
}

const ReportLoadingOverlay = ({ isVisible }: ReportLoadingOverlayProps) => {
  const [shouldRender, setShouldRender] = useState(false);
  const [opacity, setOpacity] = useState(0);
  const hideLoading = useReportLoadingStore((s) => s.hideLoading);

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
      // 약간의 지연 후 페이드인
      const timer = setTimeout(() => setOpacity(100), 10);
      return () => clearTimeout(timer);
    } else {
      // 페이드아웃 후 언마운트
      setOpacity(0);
      const timer = setTimeout(() => setShouldRender(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  if (!shouldRender) return null;

  return (
    <div
      className='fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 transition-opacity duration-300'
      style={{ opacity: opacity / 100 }}
    >
      <div className='relative flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-6 py-4 shadow-lg'>
        <Loader2 className='h-5 w-5 animate-spin text-primary-color' />
        <div>
          <p className='text-sm font-semibold text-gray-800'>
            회의록 생성 중입니다
          </p>
          <p className='text-xs text-gray-500'>
            회의록 생성 완료 후 새로고침 시 로딩 바가 사라집니다.
          </p>
        </div>
        <button
          onClick={hideLoading}
          className='absolute right-2 top-2 rounded-full p-1 transition-colors hover:bg-gray-100'
          aria-label='닫기'
        >
          <X className='h-4 w-4 text-gray-500' />
        </button>
      </div>
    </div>
  );
};

export default ReportLoadingOverlay;
