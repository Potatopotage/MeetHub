import { useRef, useEffect } from 'react'; // useState 제거

interface ReportVideoProps {
  videoUrl: string;
  title: string;
  jumpTime: number | null;
}

function ReportVideo({ videoUrl, title, jumpTime }: ReportVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (jumpTime !== null && videoRef.current) {
      videoRef.current.currentTime = jumpTime;
    }
  }, [jumpTime]);

  return (
    <div
      className='relative w-full overflow-hidden rounded-lg bg-gray-900 shadow-lg'
      style={{ aspectRatio: '16/9' }}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        title={title}
        controls
        className='h-full w-full'
      >
        영상을 지원하지 않는 브라우저입니다.
      </video>
    </div>
  );
}

export default ReportVideo;
