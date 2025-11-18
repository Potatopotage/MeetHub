import {
  RoomEvent,
  RemoteTrack,
  RemoteTrackPublication,
  // RemoteParticipant,
} from 'livekit-client';
import { useEffect } from 'react';
import { useRoomContext } from '@livekit/components-react';

export function RoomAudioFilter() {
  const room = useRoomContext();

  useEffect(() => {
    if (!room) return;

    const handleTrackSubscribed = (
      track: RemoteTrack,
      publication: RemoteTrackPublication
      // participant: RemoteParticipant
    ) => {
      const isRecordingMix = publication.trackName === 'recording_audio_mix';

      if (isRecordingMix) {
        track.stop();
        // (room as any).setTrackSubscriptionPermissions([
        //   {
        //     participantIdentity: participant.identity,
        //     disallowedTrackSids: [publication.trackSid],
        //   },
        // ]);
      }
    };

    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);

    return () => {
      room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed);
    };
  }, [room]);

  return null;
}
