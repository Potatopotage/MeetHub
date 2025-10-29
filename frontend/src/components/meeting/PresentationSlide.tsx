import {
  ParticipantTile,
  useRoomContext,
  useTracks,
} from '@livekit/components-react';
import { Track } from 'livekit-client';

function PresentationSlide() {
  const room = useRoomContext();
  if (!room) {
    return (
      <div className='grid place-items-center overflow-auto rounded-lg bg-white p-4 text-gray-500 md:p-8'>
        화면 공유 대기중...
      </div>
    );
  }

  const shareTracks = useTracks([
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]);

  if (shareTracks.length === 0) {
    return (
      <div className='grid place-items-center overflow-auto rounded-lg bg-white p-4 text-gray-500 md:p-8'>
        화면 공유 없음
      </div>
    );
  }

  const first = shareTracks[0];
  return (
    <div className='h-full w-full overflow-hidden rounded-lg bg-white'>
      <ParticipantTile trackRef={first} />
    </div>
  );
}

export default PresentationSlide;
