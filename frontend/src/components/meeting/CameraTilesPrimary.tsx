import {
  ParticipantTile,
  useRoomContext,
  useTracks,
} from '@livekit/components-react';
import { Track } from 'livekit-client';

function CameraTilesPrimary() {
  const room = useRoomContext();
  if (!room) return null;

  const cameraTracks =
    useTracks([{ source: Track.Source.Camera, withPlaceholder: false }]) || [];

  if (cameraTracks.length === 0) {
    return <div className='m-auto text-gray-400'>카메라 없음</div>;
  }
  const first = cameraTracks[0];

  return (
    <div className='grid h-full w-full grid-cols-1 gap-2'>
      <ParticipantTile trackRef={first} />
    </div>
  );
}

export default CameraTilesPrimary;
