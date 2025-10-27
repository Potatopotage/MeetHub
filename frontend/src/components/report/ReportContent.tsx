import { useRef } from 'react';
import { formatMsToTime } from '../../utils/time';
import type { TranscriptItem } from '../../types/report';

interface ReportContentProps {
  videoUrl: string;
  title: string;
  transcript: TranscriptItem[];
}

const ReportContent = ({ videoUrl, title, transcript }: ReportContentProps) => {
  // 비디오 타임라인 제어
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleTranscriptClick = (ms: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = ms / 1000;
      videoRef.current.play();
    }
  };

  return (
    <div className='space-y-8 lg:col-span-2'>
      {/* 비디오 플레이어 */}
      <div className='w-full' style={{ aspectRatio: '16/9' }}>
        <div className='relative h-full w-full overflow-hidden rounded-lg bg-gray-900'>
          <video
            src={videoUrl}
            ref={videoRef}
            controls
            title={title}
            className='h-full w-full'
          >
            영상을 지원하지 않는 브라우저입니다.
          </video>
        </div>
      </div>

      {/* 회의 기록 */}
      <div className='mb-4 flex items-center space-x-2'>
        <h2 className='px-3 text-2xl font-semibold'>회의 기록</h2>
      </div>
      <div className='flex max-h-96 flex-col overflow-y-auto pr-2'>
        {transcript.map((item, index) => (
          <div
            key={index}
            onClick={() => handleTranscriptClick(item.start_time)}
            className={`rounded-lg p-3 ${
              !item.highlighted ? 'bg-gray-50' : ''
            } cursor-pointer transition-colors hover:bg-gray-100`}
          >
            <p className='text-base font-semibold text-gray-800'>
              {item.speaker}
              <span className='ml-2 text-xs font-normal text-gray-500'>
                {formatMsToTime(item.start_time)}
              </span>
            </p>
            <p className='mt-1 text-gray-700'>
              <span className={item.highlighted ? 'bg-yellow-100' : ''}>
                {item.text}
              </span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportContent;
