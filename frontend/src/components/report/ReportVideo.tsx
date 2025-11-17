import { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface ReportVideoProps {
  videoUrl: string;
  title: string;
  jumpTime: number | null;
  onTimeUpdate?: (currentTimeSec: number) => void;
  onHeightChange?: (height: number) => void;
}

export interface ReportVideoRef {
  getHeight: () => number | null;
}

const ReportVideo = forwardRef<ReportVideoRef, ReportVideoProps>(
  ({ videoUrl, title, jumpTime, onTimeUpdate, onHeightChange }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const lastEmitRef = useRef<number>(0);
    
    useImperativeHandle(ref, () => ({
      getHeight: () => {
        return containerRef.current?.offsetHeight ?? null;
      },
    }));

    useEffect(() => {
      if (jumpTime !== null && videoRef.current) {
        videoRef.current.currentTime = jumpTime;
      }
    }, [jumpTime]);

    // 비디오 컨테이너 높이 변화 감지
    useEffect(() => {
      if (!containerRef.current || !onHeightChange) return;

      const updateHeight = () => {
        const height = containerRef.current?.offsetHeight;
        if (height !== undefined && height !== null) {
          onHeightChange(height);
        }
      };

      // 초기 높이 설정
      const timeoutId = setTimeout(updateHeight, 100);

      // ResizeObserver로 리사이즈 감지
      const resizeObserver = new ResizeObserver(() => {
        updateHeight();
      });

      resizeObserver.observe(containerRef.current);

      return () => {
        clearTimeout(timeoutId);
        resizeObserver.disconnect();
      };
    }, [onHeightChange]);

    return (
      <div
        ref={containerRef}
        className='relative w-full overflow-hidden rounded-lg bg-gray-900 shadow-lg'
        style={{ aspectRatio: '16/9' }}
      >
      {/* <iframe
        src={`https://www.youtube.com/embed/${videoUrl}`}
        title='YouTube video player'
        allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
        allowFullScreen
        className='h-full w-full'
      ></iframe> */}
      <video
        ref={videoRef}
        src={`https://${import.meta.env.VITE_VIDEO_STORAGE_URL}/${videoUrl}/playlist.m3u8`}
        title={title}
        controls
        className='h-full w-full'
        onError={(e) => {
          const el = e.currentTarget;
          console.error('VIDEO ERROR', {
            networkState: el.networkState,
            readyState: el.readyState,
            error: el.error,
            src: el.currentSrc,
          });
        }}
        onTimeUpdate={() => {
          if (!onTimeUpdate || !videoRef.current) return;
          const now = Date.now();
          // 100ms(1초) 단위 갱신
          if (now - lastEmitRef.current < 100) return;
          lastEmitRef.current = now;
          onTimeUpdate(videoRef.current.currentTime);
        }}
      >
        영상을 지원하지 않는 브라우저입니다.
      </video>
    </div>
  );
});

ReportVideo.displayName = 'ReportVideo';

export default ReportVideo;
