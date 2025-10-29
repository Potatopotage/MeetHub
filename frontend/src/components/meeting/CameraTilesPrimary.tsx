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
    useTracks([{ source: Track.Source.Camera, withPlaceholder: true }]) || [];

  if (cameraTracks.length === 0) {
    return <div className='m-auto text-gray-400'>카메라 없음</div>;
  }

  return (
    <div className='grid h-full w-full grid-cols-1 gap-2'>
      {cameraTracks.map((tr) => (
        <ParticipantTile
          key={`${tr.participant.sid}-${tr.source}`}
          trackRef={tr}
        />
      ))}
    </div>
  );
}

export default CameraTilesPrimary;
