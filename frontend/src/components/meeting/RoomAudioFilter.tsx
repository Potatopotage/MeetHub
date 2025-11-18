import {
  RemoteTrack,
  RemoteTrackPublication,
  RoomEvent,
  TrackPublication,
} from 'livekit-client';
import { useEffect } from 'react';
import { useRoomContext } from '@livekit/components-react';

const RECORDING_TRACK_NAME = 'recording_audio_mix';

export function RoomAudioFilter() {
  const room = useRoomContext();

  useEffect(() => {
    if (!room) return;

    const unsubscribeRecordingMix = (
      publication: RemoteTrackPublication,
      track?: RemoteTrack
    ) => {
      if (publication.trackName !== RECORDING_TRACK_NAME) return;

      if (publication.subscriptionStatus !== TrackPublication.SubscriptionStatus.Unsubscribed) {
        publication.setSubscribed(false);
      }

      if (track) {
        track.detach();
        track.stop();
      }
    };

    const handleTrackSubscribed = (
      track: RemoteTrack,
      publication: RemoteTrackPublication
    ) => {
      unsubscribeRecordingMix(publication, track);
    };

    // handle already subscribed tracks (e.g., agent joined earlier)
    room.remoteParticipants.forEach((participant) => {
      participant.trackPublications.forEach((publication) => {
        if (
          publication.trackName === RECORDING_TRACK_NAME &&
          publication.isSubscribed &&
          publication.track
        ) {
          unsubscribeRecordingMix(publication, publication.track);
        }
      });
    });

    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);

    return () => {
      room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed);
    };
  }, [room]);

  return null;
}
