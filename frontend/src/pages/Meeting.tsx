import { useEffect, useRef } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';

import MeetingHeader from '../components/meeting/MeetingHeader';
import Sidebar from '../components/meeting/Sidebar';
import MeetingRoom from '../components/meeting/MeetingRoom';

import { useMeetingStore } from '../store/useMeetingStore';
import { useAuthStore } from '../store/useAuthStore';
import { enterMeeting } from '../api/meetingService';

function Meeting() {
  const [params] = useSearchParams();
  const roomId = params.get('roomId') || '';

  const isSignedIn = useAuthStore((s) => s.isSignedIn);
  const myUserId = useAuthStore((s) => s.userId);

  const storedServerUrl = useMeetingStore((s) => s.serverUrl);
  const storedToken = useMeetingStore((s) => s.token);
  const hostId = useMeetingStore((s) => s.hostId);

  const isHost = myUserId === hostId;

  // 한 번만 실행되도록 ref로 추적
  const hasCalledApi = useRef(false);

  useEffect(() => {
    if (!roomId) return;
    if (storedServerUrl && storedToken) return; // 이미 연결 정보 있으면 스킵
    if (hasCalledApi.current) return; // 이미 API 호출했으면 스킵

    hasCalledApi.current = true;

    (async () => {
      try {
        const response = await enterMeeting({
          roomId,
          password: '',
        });

        if (response.success && response.content) {
          const {
            displayName,
            hostId: responseHostId,
            serverUrl,
            token,
            createdAt,
          } = response.content;

          if (serverUrl && token) {
            // 스토어에 직접 업데이트
            useMeetingStore.setState({
              roomId: roomId,
              displayName: displayName,
              hostId: responseHostId,
              serverUrl: serverUrl,
              token: token,
              createdAt: createdAt,
            });
          }
        }
      } catch (error) {
        console.error('[Meeting] API 호출 실패:', error);
        hasCalledApi.current = false; // 실패 시 재시도 가능하도록
      }
    })();
  }, [roomId]); // roomId만 의존성에 포함

  if (!roomId) {
    return <Navigate to='/' replace />;
  }

  if (!isSignedIn) {
    sessionStorage.setItem('redirectAfterLogin', `/meeting?roomId=${roomId}`);
    return <Navigate to='/signin' replace />;
  }

  if (!storedServerUrl || !storedToken) {
    return (
      <div className='relative flex h-screen flex-col overflow-hidden bg-gray-800'>
        <Sidebar />
        <div className='relative z-10 flex-shrink-0'>
          <MeetingHeader />
        </div>
        <div className='flex min-h-0 w-full flex-1 flex-row items-center justify-center gap-1 overflow-hidden px-20 pb-2 pr-20 pt-4'>
          <div className='flex h-full min-w-0 max-w-[420px] flex-[3_1_0%] flex-col gap-y-1'>
            <div className='flex min-h-0 flex-1'>
              <div className='m-auto text-white'>회의 연결 중...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MeetingRoom
      serverUrl={storedServerUrl}
      token={storedToken}
      isHost={isHost}
      roomId={roomId}
    />
  );
}

export default Meeting;
