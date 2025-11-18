import {
  RoomEvent,
  Track,
  RemoteTrack,
  RemoteTrackPublication,
  RemoteParticipant,
} from 'livekit-client';
import { useEffect } from 'react';
import { useRoomContext } from '@livekit/components-react';

export function RoomAudioFilter() {
  const room = useRoomContext();

  useEffect(() => {
    if (!room) return;

    const handleTrackSubscribed = (
      track: RemoteTrack,
      publication: RemoteTrackPublication,
      participant: RemoteParticipant
    ) => {
      const isRecordingMix =
        publication.source === Track.Source.Microphone &&
        publication.trackName === 'recording_audio_mix';

      if (isRecordingMix) {
        console.log(
          `Unsubscribing from recording mix track: ${publication.trackSid}`
        );

        track.stop();
        (participant as any).setSubscribed(publication, false);
      }
    };

    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);

    return () => {
      room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed);
    };
  }, [room]);

  return null;
}
