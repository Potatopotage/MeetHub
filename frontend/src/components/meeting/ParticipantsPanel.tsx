import { useParticipants } from '@livekit/components-react';

import { useEffect } from 'react';

import { Mic, MicOff, Video, VideoOff } from 'lucide-react';

import { useMeetingStore } from '../../store/useMeetingStore';

const ParticipantsPanel = () => {
  const participants = useParticipants();
  const hostId = useMeetingStore((s) => s.hostId);

  useEffect(() => {
    console.log(participants);
  }, []);

  // 발표자: hostId와 일치하는 identity를 가진 참여자
  const host = participants.find((p) => p.identity === hostId?.toString());

  return (
    <div className='flex-1 space-y-4 overflow-y-auto'>
      <div>
        <div className='mb-3 flex items-center gap-2 text-sm font-semibold text-main-text-color'>
          <div className='h-4 w-1 rounded-full bg-[#D6EBFE]'></div>
          발표자
        </div>

        <div className='flex items-center justify-between gap-3 rounded-lg bg-base-color1 p-3'>
          <div className='min-w-0 text-sm font-medium text-main-text-color'>
            {host?.name}
          </div>
          <div className='flex items-center gap-2'>
            {host?.isMicrophoneEnabled ? (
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
        <div className='mb-3 flex items-center gap-2 text-sm font-semibold text-main-text-color'>
          <div className='h-4 w-1 rounded-full bg-[#D6EBFE]'></div>
          참가자
        </div>

        <ul className='space-y-2'>
          {/* 발표자를 제외한 참가자 */}
          {participants
            // 발표자(hostId)를 제외한 참가자들
            .filter((p) => p.identity !== hostId?.toString())
            .map((p) => (
              <li
                key={p.sid}
                className='flex items-center justify-between gap-3 rounded-lg bg-base-color1 p-3'
              >
                <div className='min-w-0 text-sm font-medium text-main-text-color'>
                  {p.name ?? p.identity}
                </div>
                <div className='flex items-center gap-2'>
                  {p.isMicrophoneEnabled ? (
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
