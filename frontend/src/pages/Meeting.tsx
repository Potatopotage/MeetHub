import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import '@livekit/components-styles';

import MeetingHeader from '../components/meeting/MeetingHeader';
import PresentationSlide from '../components/meeting/PresentationSlide';
import MeetingControlBar from '../components/meeting/MeetingControlBar';
import Sidebar from '../components/meeting/Sidebar';
import { useMeetingStore } from '../store/useMeetingStore';
import { enterMeeting } from '../api/meetingService';
import CameraTilesPrimary from '../components/meeting/CameraTilesPrimary';

function Meeting() {
  const [params] = useSearchParams();
  const roomId = params.get('roomId') || '';
  const passwordParam = params.get('password') || params.get('pwd') || '';

  // 스토어에 생성 직후 받은 연결 정보가 있으면 우선 사용
  const storedServerUrl = useMeetingStore((s) => s.serverUrl);
  const storedToken = useMeetingStore((s) => s.token);

  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) return;
    // 스토어에 토큰/URL이 있으면 바로 사용
    if (storedServerUrl && storedToken) {
      setServerUrl(storedServerUrl);
      setToken(storedToken);
      return;
    }
    // 그렇지 않으면 비밀번호로 join 시도
    (async () => {
      const res = await enterMeeting({ roomId, password: passwordParam });
      if (res.success && res.content) {
        setServerUrl(res.content.serverUrl);
        setToken(res.content.token);
      }
    })();
  }, [roomId, storedServerUrl, storedToken, passwordParam]);

  const effectiveServerUrl = storedServerUrl || serverUrl;
  const effectiveToken = storedToken || token;
  const isReady = Boolean(effectiveServerUrl && effectiveToken);

  if (!roomId) return <Navigate to='/' replace />;

  if (!isReady) {
    return (
      <div className='relative flex h-screen flex-col overflow-hidden bg-gray-800'>
        <Sidebar />
        <div className='relative z-10 flex-shrink-0'>
          <MeetingHeader />
        </div>
        <div className='flex min-h-0 w-full flex-1 flex-row items-center justify-center gap-1 overflow-hidden px-20 pb-2 pr-20 pt-4'>
          <div className='flex h-full min-w-0 max-w-screen-xl flex-[4_1_0%] items-stretch rounded-lg bg-white shadow-lg'>
            <div className='m-auto text-gray-500'>화면 공유 대기중...</div>
          </div>
          <div className='flex h-full min-w-0 max-w-[420px] flex-[3_1_0%] flex-col gap-y-1'>
            <div className='flex min-h-0 flex-1'>
              <div className='m-auto text-white'>회의 연결 중...</div>
            </div>
          </div>
        </div>
        <div className='relative z-0 flex-shrink-0'>
          <MeetingControlBar />
        </div>
      </div>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={effectiveServerUrl!}
      token={effectiveToken!}
      connect
      audio
      video
    >
      <div className='relative flex h-screen flex-col overflow-hidden bg-gray-800'>
        <Sidebar />
        <div className='relative z-10 flex-shrink-0'>
          <MeetingHeader />
        </div>
        <div className='flex min-h-0 w-full flex-1 flex-row items-center justify-center gap-1 overflow-hidden px-20 pb-2 pr-20 pt-4'>
          <div className='flex h-full min-w-0 max-w-screen-xl flex-[4_1_0%] items-stretch rounded-lg bg-white shadow-lg'>
            <PresentationSlide />
          </div>
          <div className='flex h-full min-w-0 max-w-[420px] flex-[3_1_0%] flex-col gap-y-1'>
            <div className='flex min-h-0 flex-1'>
              <CameraTilesPrimary />
            </div>
          </div>
        </div>
        <div className='relative z-0 flex-shrink-0'>
          <MeetingControlBar />
        </div>
        <RoomAudioRenderer />
      </div>
    </LiveKitRoom>
  );
}

export default Meeting;
