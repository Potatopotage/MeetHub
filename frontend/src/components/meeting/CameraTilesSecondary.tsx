import {
  ParticipantTile,
  useRoomContext,
  useTracks,
} from '@livekit/components-react';
import { Track } from 'livekit-client';

function CameraTilesSecondary() {
  const room = useRoomContext();
  if (!room) return null;

  const cameraTracks =
    useTracks([{ source: Track.Source.Camera, withPlaceholder: true }]) || [];

  if (cameraTracks.length === 0 || cameraTracks.length === 1) {
    return <div className='m-auto text-gray-400'>카메라 없음</div>;
  }

  const second = cameraTracks[1];
  return (
    <div className='grid h-full w-full grid-cols-1 gap-2'>
      <ParticipantTile trackRef={second} />
    </div>
  );
}

export default CameraTilesSecondary;
