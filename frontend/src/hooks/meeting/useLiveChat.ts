import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Room,
  RoomEvent,
  RemoteParticipant,
  DataPacket_Kind,
  Encryption_Type,
} from 'livekit-client';
import { useRoomContext } from '@livekit/components-react';

export type ChatMsg = {
  id: string;
  text: string;
  ts: number;
  senderId: string;
  senderName?: string;
};

const TOPIC = 'chat';

export function useLivekitChat() {
  const room = useRoomContext() as Room | undefined;

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const dedupe = useRef<Set<string>>(new Set());

  /** 메시지 수신 */
  useEffect(() => {
    if (!room) return;

    const onData = (
      payload: Uint8Array,
      participant?: RemoteParticipant,
      _kind?: DataPacket_Kind,
      topic?: string,
      _encryptionType?: Encryption_Type
    ) => {
      if (topic !== TOPIC) return;

      try {
        const msg = JSON.parse(new TextDecoder().decode(payload)) as ChatMsg;

        // 중복 메시지 방지
        if (dedupe.current.has(msg.id)) return;
        dedupe.current.add(msg.id);

        setMessages((prev) => [
          ...prev,
          {
            ...msg,
            senderName: participant?.name ?? participant?.identity ?? '익명',
          },
        ]);
      } catch (err) {
        console.error('채팅 메시지 파싱 실패', err);
      }
    };

    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [room]);

  /** 메시지 송신 */
  const send = useCallback(
    (text: string) => {
      if (!room) return;

      const clean = text.trim();
      if (!clean) return;

      const local = room.localParticipant;

      const msg: ChatMsg = {
        id: crypto.randomUUID(),
        text: clean,
        ts: Date.now(),
        senderId: local.identity ?? 'me',
        senderName: local.name ?? '나',
      };

      const bytes = new TextEncoder().encode(JSON.stringify(msg));

      room.localParticipant.publishData(bytes, {
        topic: TOPIC,
        reliable: true,
      });

      setMessages((prev) => [...prev, msg]);
    },
    [room]
  );

  /** 내가 보낸 메시지인지 체크 */
  const isMe = useCallback(
    (senderId?: string) => {
      const me = room?.localParticipant.identity;
      return !!senderId && senderId === me;
    },
    [room]
  );

  return { messages, send, isMe };
}
