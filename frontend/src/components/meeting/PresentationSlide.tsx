import { useEffect, useRef, type ReactNode } from 'react';
import { ParticipantTile, useRoomContext, useTracks } from '@livekit/components-react';
import { Track } from 'livekit-client';

export interface PresentationSlideProps {
  onResize?: (heightPx: number) => void;
}

function PresentationSlide({ onResize }: PresentationSlideProps) {
  const room = useRoomContext();
  const shareTracks = useTracks([
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Observe the actual video height inside the ParticipantTile and report upwards
  useEffect(() => {
    if (!onResize) return;
    if (!room) return;
    if (shareTracks.length === 0) return;

    const containerEl = containerRef.current;
    if (!containerEl) return;

    const getVideoEl = (): HTMLVideoElement | null => {
      return containerEl.querySelector('video');
    };

    let videoEl = getVideoEl();

    const report = () => {
      const heightPx = videoEl?.clientHeight ?? 0;
      if (heightPx > 0) onResize(heightPx);
    };

    let resizeObs: ResizeObserver | null = null;
    let mutationObs: MutationObserver | null = null;

    if (videoEl) {
      report();
      resizeObs = new ResizeObserver(report);
      resizeObs.observe(videoEl);
    } else {
      mutationObs = new MutationObserver(() => {
        videoEl = getVideoEl();
        if (videoEl) {
          report();
          resizeObs = new ResizeObserver(report);
          resizeObs.observe(videoEl);
          mutationObs?.disconnect();
        }
      });
      mutationObs.observe(containerEl, { childList: true, subtree: true });
    }

    const onWindow = () => report();
    window.addEventListener('resize', onWindow);

    return () => {
      window.removeEventListener('resize', onWindow);
      resizeObs?.disconnect();
      mutationObs?.disconnect();
    };
  }, [onResize, room, shareTracks.length]);

  let content: ReactNode;
  if (!room) {
    content = (
      <div className='grid place-items-center overflow-auto rounded-lg bg-white p-4 text-gray-500 md:p-8'>
        화면 공유 대기중...
      </div>
    );
  } else if (shareTracks.length === 0) {
    content = (
      <div className='grid place-items-center overflow-auto rounded-lg bg-white p-4 text-gray-500 md:p-8'>
        화면 공유 없음
      </div>
    );
  } else {
    const first = shareTracks[0];
    content = (
      <div ref={containerRef} className='lk-share-fit h-full w-full'>
        <ParticipantTile trackRef={first} />
      </div>
    );
  }

  return content;
}

export default PresentationSlide;
