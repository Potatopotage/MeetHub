import { useState, useEffect, useCallback } from 'react';

type StartArgs = {
  roomId: string;
  serverUrl: string;
  options?: Record<string, any>; // 필요 시 해상도 등 옵션 확장
};

type StartResWire = {
  success?: boolean;
  message?: string;
  content?: { egressId?: string; url?: string };
  egressId?: string; // 백엔드 구현에 따라 키 다를 수 있어 보조
  url?: string;
};

type LoadingState = 'start' | 'stop' | null;

export function useRecording(
  apiBase = '/api/recordings',
  storageKey = 'egressId'
) {
  const [egressId, setEgressId] = useState<string | null>(null);
  const [loading, setLoading] = useState<LoadingState>(null);
  const [error, setError] = useState<string | null>(null);

  // 이전 세션 복구 (새로고침해도 stop 가능)
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) setEgressId(saved);
  }, [storageKey]);

  useEffect(() => {
    if (egressId) localStorage.setItem(storageKey, egressId);
    else localStorage.removeItem(storageKey);
  }, [egressId, storageKey]);

  const start = useCallback(
    async ({ roomId, serverUrl, options }: StartArgs) => {
      if (!roomId || !serverUrl) throw new Error('roomId/serverUrl required');

      setLoading('start');
      setError(null);
      try {
        const res = await fetch(`${apiBase}/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ roomId, serverUrl, options }),
        });

        // 에러 메시지 캡처
        const text = await res.text();
        const data: StartResWire = (() => {
          try {
            return JSON.parse(text);
          } catch {
            return { message: text as any };
          }
        })();

        if (!res.ok || data.success === false) {
          throw new Error(data.message || '녹화 시작 실패');
        }

        const id = data.content?.egressId ?? data.egressId;
        if (!id) throw new Error('egressId 없음');

        setEgressId(id);
        return { egressId: id, url: data.content?.url ?? data.url };
      } catch (e: any) {
        setError(e?.message ?? 'start error');
        throw e;
      } finally {
        setLoading(null);
      }
    },
    [apiBase]
  );

  const stop = useCallback(async () => {
    if (!egressId) return;

    setLoading('stop');
    setError(null);
    try {
      const res = await fetch(`${apiBase}/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ egressId }),
      });

      const text = await res.text();
      const data: StartResWire = (() => {
        try {
          return JSON.parse(text);
        } catch {
          return { message: text as any };
        }
      })();

      if (!res.ok || data.success === false) {
        throw new Error(data.message || '녹화 중지 실패');
      }

      setEgressId(null);
    } catch (e: any) {
      setError(e?.message ?? 'stop error');
      throw e;
    } finally {
      setLoading(null);
    }
  }, [apiBase, egressId]);

  const reset = useCallback(() => {
    setEgressId(null);
    setError(null);
    setLoading(null);
    localStorage.removeItem(storageKey);
  }, [storageKey]);

  return {
    egressId,
    isRecording: !!egressId,
    loading, // 'start' | 'stop' | null
    error, // 마지막 에러 메시지
    start, // ({ roomId, serverUrl, options? })
    stop, // ()
    reset, // 로컬 상태 초기화
  };
}
