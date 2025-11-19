import { useEffect } from 'react';
import { useRoomContext } from '@livekit/components-react';
import {
  RoomEvent,
  type DataPacket_Kind,
  type Encryption_Type,
  type RemoteParticipant,
} from 'livekit-client';
import { useSummaryStore } from '../../store/useSummaryStore';

// LiveKit DataChannel에서 5분 요약(type: 'summary_5min')을 구독해 로컬 세션 스토어에 누적
export function useMeetingSummaryStream(enabled: boolean = true) {
  const room = useRoomContext();
  const push = useSummaryStore((s) => s.push);

  useEffect(() => {
    if (!room || !enabled) return;

    const onData = (
      payload: Uint8Array,
      _participant?: RemoteParticipant,
      _kind?: DataPacket_Kind,
      _topic?: string,
      _encryptionType?: Encryption_Type
    ) => {
      try {
        const decoded = new TextDecoder().decode(payload);
        const msg = JSON.parse(decoded);

        if (msg?.type !== 'summary_5min') return;

        const at = Number(msg?.data?.last_summary_time ?? NaN);
        const text = String(msg?.data?.summary ?? '').trim();
        if (!Number.isFinite(at) || !text) return;

        push({ atSeconds: at, text });
      } catch {
        // 무시: 다른 타입이거나 잘못된 페이로드
      }
    };

    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [room, enabled, push]);
}


