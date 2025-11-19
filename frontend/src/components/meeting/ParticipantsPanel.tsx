import { useMemo } from 'react';

import { useParticipants } from '@livekit/components-react';
import { Mic, MicOff, Video, VideoOff } from 'lucide-react';

import { useMeetingStore } from '../../store/useMeetingStore';

const ParticipantsPanel = () => {
  const participants = useParticipants();
  const hostId = useMeetingStore((s) => s.hostId);

  const isAgent = (p: any) => {
    if (typeof p?.identity === 'string' && p.identity.startsWith('agent-')) {
      return true;
    }
    try {
      const meta = JSON.parse(p?.metadata ?? '{}');
      if (meta?.role === 'agent' || meta?.kind === 'AGENT') return true;
    } catch {}
    return false;
  };

  const visible = useMemo(
    () => participants.filter((p) => !isAgent(p)),
    [participants]
  );

  // 발표자: HostId와 일치하는 참가자
  const host = visible.find(
    (p) =>
      p.identity &&
      String(hostId) &&
      p.identity.startsWith(String(hostId) + '-')
  );

  return (
    <div className='flex-1 space-y-4 overflow-y-auto'>
      <div>
        <div className='text-main-text-color text-md mb-3 flex items-center gap-2 font-medium text-gray-100'>
          <div className='h-5 w-1 rounded-full bg-blue-600'></div>
          발표자
        </div>

        <div className='bg-base-color1 flex items-center justify-between gap-3 rounded-lg p-3'>
          <div className='text-main-text-color min-w-0 text-sm font-medium text-gray-100'>
            {host?.name}
          </div>
          <div className='flex items-center gap-2'>
            {!host?.isMicrophoneEnabled ? (
              <MicOff className='h-4 w-4 text-red-400 md:h-5 md:w-5' />
            ) : (
              <Mic className='h-4 w-4 text-green-400 md:h-5 md:w-5' />
            )}
            {host?.isCameraEnabled ? (
              <Video className='h-4 w-4 text-green-400 md:h-5 md:w-5' />
            ) : (
              <VideoOff className='h-4 w-4 text-gray-400 md:h-5 md:w-5' />
            )}
          </div>
        </div>
      </div>

      <div>
        <div className='text-main-text-color text-md mb-3 flex items-center gap-2 font-medium text-gray-100'>
          <div className='h-5 w-1 rounded-full bg-blue-600'></div>
          참가자
        </div>

        <ul className='space-y-2'>
          {/* 발표자와 agent를 제외한 제외한 참가자 */}
          {visible
            .filter((p) => {
              const hostPrefix = String(hostId) + '-';
              return p.identity && !p.identity.startsWith(hostPrefix);
            })
            .map((p) => (
              <li
                key={p.sid}
                className='bg-base-color1 flex items-center justify-between gap-3 rounded-lg p-3'
              >
                <div className='text-main-text-color min-w-0 text-sm font-medium text-gray-100'>
                  {p.name ?? p.identity}
                </div>
                <div className='flex items-center gap-2'>
                  {!p.isMicrophoneEnabled ? (
                    <MicOff className='h-4 w-4 text-red-400 md:h-5 md:w-5' />
                  ) : (
                    <Mic className='h-4 w-4 text-green-400 md:h-5 md:w-5' />
                  )}
                </div>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
};

export default ParticipantsPanel;
