import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRoomContext } from '@livekit/components-react';
import {
  RoomEvent,
  type DataPacket_Kind,
  type Encryption_Type,
  type RemoteParticipant,
} from 'livekit-client';

export type CaptionsMessage = {
  text: string;
  lang?: string;
  ts?: number;
  speakerId?: string;
  confidence?: number;
  isFinal?: boolean;
  [key: string]: unknown;
};

/** 훅 동작을 제어하기 위한 옵션 */
export type UseLivekitCaptionsOptions = {
  /** 구독할 DataChannel 주제 */
  topic?: string;
  /** 자막 수신 on/off
   *  false면 수신 패킷을 무시 */
  enabled?: boolean;
  /** 텍스트 업데이트 시 호출되는 콜백 */
  onText?: (text: string, message: CaptionsMessage) => void;
  /** 이전 텍스트에 이어붙여 누적 표시할지 여부 */
  accumulate?: boolean;
  /** 누적/단건 텍스트의 최대 길이 */
  maxLen?: number;
  /** 빠른 구간 내 잦은 업데이트를 디바운스 */
  debounceMs?: number;
};

const DEFAULT_TOPIC = 'captions';
const DEFAULT_MAXLEN = 4000;

/**
 * LiveKit DataChannel에서 자막 메시지를 구독해 UI에 표시할 텍스트를 제공
 * 반환값:
 *  - text: 화면에 표시할 최종 자막 문자열
 *  - lastMessage: 마지막으로 수신한 전체 메시지
 *  - setText: 외부에서 수동 갱신할 때 사용
 *  - reset: 내부 상태 초기화
 */
export function useLivekitCaptions(options?: UseLivekitCaptionsOptions) {
  const {
    topic = DEFAULT_TOPIC,
    enabled = true,
    onText,
    accumulate = false,
    maxLen = DEFAULT_MAXLEN,
    debounceMs = 0,
  } = options ?? {};

  const room = useRoomContext();
  const [text, setText] = useState<string>('');
  const [lastMessage, setLastMessage] = useState<CaptionsMessage | null>(null);

  const timerRef = useRef<number | null>(null);
  const pendingTextRef = useRef<string | null>(null);

  // 디바운스가 설정된 경우, 일정 시간 후에 일괄 반영
  const applyText = useCallback(
    (nextText: string, message: CaptionsMessage) => {
      if (debounceMs > 0) {
        pendingTextRef.current = nextText;
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setText(pendingTextRef.current ?? '');
          setLastMessage(message);
          pendingTextRef.current = null;
          timerRef.current = null;
        }, debounceMs);
        return;
      }
      setText(nextText);
      setLastMessage(message);
    },
    [debounceMs]
  );

  useEffect(() => {
    if (!room) return;
    // LiveKit Data 패킷 수신 핸들러
    const onData = (
      payload: Uint8Array,
      _participant?: RemoteParticipant,
      _kind?: DataPacket_Kind,
      _dataTopic?: string,
      _encryptionType?: Encryption_Type
    ) => {
      if (!enabled) return;
      try {
        const decoded = new TextDecoder().decode(payload);
        let message: any;
        try {
          message = JSON.parse(decoded);
        } catch {
          // 문자열만 올 때는 자막으로 간주
          message = { type: 'caption', text: decoded };
        }

        // message.type === 'caption'만 처리
        if (message?.type !== 'caption') return;

        // 텍스트 추출 우선순위: message.data.text → message.text
        const incomingSource =
          (message as any)?.data?.text ?? (message as any)?.text ?? '';
        const incoming = String(incomingSource).trim();
        if (!incoming) return;

        // 누적 모드에서는 공백을 하나 두고 이어붙인다. 최대 길이를 초과하면 앞부분을 절단
        const next = accumulate
          ? trimToMax(`${text ? `${text} ` : ''}${incoming}`, maxLen)
          : trimToMax(incoming, maxLen);
        applyText(next, message);
        if (onText) onText(next, message);
      } catch {
        // 잘못된 패킷은 무시
      }
    };
    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [room, topic, enabled, accumulate, maxLen, text, applyText, onText]);

  // 참가자 연결/해제 로깅 제거

  useEffect(() => {
    // 언마운트 시 남아있는 디바운스 타이머 정리
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  // 화면 초기화/회의 전환 등에 대비한 수동 초기화 함수
  const reset = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pendingTextRef.current = null;
    setText('');
    setLastMessage(null);
  }, []);

  return useMemo(
    () => ({
      text,
      lastMessage,
      setText,
      reset,
    }),
    [text, lastMessage, reset]
  );
}

// 입력 문자열이 최대 길이를 넘으면 뒤에서부터 maxLen 유지
function trimToMax(input: string, maxLen: number): string {
  if (input.length <= maxLen) return input;
  return input.slice(input.length - maxLen);
}
