import { useState, useCallback } from 'react';
import { leaveMeeting } from '../../api/meetingService';

export function useLeaveMeeting() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const leave = useCallback(async ({ roomId }: { roomId: string }) => {
    setLoading(true);
    setError(null);
    try {
      await leaveMeeting({ roomId });
    } catch (e: any) {
      setError(e?.message ?? '방 나가기 실패');
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
  }, []);

  return { loading, error, leave, reset };
}

