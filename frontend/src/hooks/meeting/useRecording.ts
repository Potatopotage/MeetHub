import { useState, useCallback } from 'react';
import { startRecording, stopRecording } from '../../api/meetingService';

type LoadingState = 'start' | 'stop' | null;

export function useRecording() {
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState<LoadingState>(null);
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(async ({ roomId }: { roomId: string }) => {
    setLoading('start');
    setError(null);
    try {
      await startRecording({ roomId });
      setIsRecording(true);
    } catch (e: any) {
      setError(e?.message ?? '녹화 시작 실패');
      throw e;
    } finally {
      setLoading(null);
    }
  }, []);

  const stop = useCallback(async ({ roomId }: { roomId: string }) => {
    setLoading('stop');
    setError(null);
    try {
      await stopRecording({ roomId });
      setIsRecording(false);
    } catch (e: any) {
      setError(e?.message ?? '녹화 중지 실패');
      throw e;
    } finally {
      setLoading(null);
    }
  }, []);

  const reset = useCallback(() => {
    setIsRecording(false);
    setLoading(null);
    setError(null);
  }, []);

  return { isRecording, loading, error, start, stop, reset };
}
