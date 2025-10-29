import { ParticipantTile, useRoomContext, useTracks } from '@livekit/components-react';
import { Track } from 'livekit-client';

function PresentationSlide() {
  const room = useRoomContext();
  if (!room) {
    return (
      <div className="bg-white rounded-lg p-4 md:p-8 overflow-auto grid place-items-center text-gray-500">
        화면 공유 대기중...
      </div>
    );
  }

  const shareTracks = useTracks([{ source: Track.Source.ScreenShare, withPlaceholder: false }]);

  if (shareTracks.length === 0) {
    return (
      <div className="bg-white rounded-lg p-4 md:p-8 overflow-auto grid place-items-center text-gray-500">
        화면 공유 없음
      </div>
    );
  }

  const first = shareTracks[0];
  return (
    <div className="bg-white rounded-lg overflow-hidden w-full h-full">
      <ParticipantTile trackRef={first} />
    </div>
  );
}

export default PresentationSlide;
