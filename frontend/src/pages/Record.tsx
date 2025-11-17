import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import StageLayout from '../components/meeting/StageLayout';

function q(name: string) {
  return new URLSearchParams(window.location.search).get(name) ?? '';
}

export default function Record() {
  const serverUrl = q('serverUrl');
  const token = q('token');

  if (!serverUrl || !token) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'grid',
          placeItems: 'center',
          color: '#fff',
          background: '#0b1220',
        }}
      >
        <p>Missing params: serverUrl / token</p>
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', background: '#0b1220' }}>
      <LiveKitRoom
        serverUrl={serverUrl}
        token={token}
        connect
        audio
        video={false}
        options={{ adaptiveStream: true, dynacast: true }}
      >
        <div style={{ height: '100vh' }}>
          <StageLayout
            isHost={false}
            isEditMode={false}
            onResetLayout={() => {}}
          />
        </div>
        <RoomAudioRenderer />
      </LiveKitRoom>
    </div>
  );
}
