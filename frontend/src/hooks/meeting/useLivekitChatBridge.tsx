import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import { useRoomContext } from '@livekit/components-react';
import {
  RoomEvent,
  type Room,
  type RemoteParticipant,
  type DataPacket_Kind,
  type Encryption_Type,
} from 'livekit-client';
import { useChatStore, type ChatMsg } from '../../store/useChatStore';
import { useMeetingStore } from '../../store/useMeetingStore';

type ChatActions = {
  send: (text: string) => void;
  isMe: (id?: string) => boolean;
  roomKey: string;
};
const ChatActionsCtx = createContext<ChatActions | null>(null);
export const useChatActions = () => {
  const v = useContext(ChatActionsCtx);
  if (!v) throw new Error('ChatBridgeProvider 밖에서 useChatActions 사용');
  return v;
};

export function ChatBridgeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const room = useRoomContext() as Room | undefined;
  const meetingRoomId = useMeetingStore((s) => s.roomId);
  const roomKey = meetingRoomId ?? 'default';

  const push = useChatStore((s) => s.push);
  const dedupe = useRef<Set<string>>(new Set());
  const TOPIC = 'chat';

  // 수신 → 저장소로 바로 push
  useEffect(() => {
    if (!room) return;
    const onData = (
      payload: Uint8Array,
      p?: RemoteParticipant,
      _k?: DataPacket_Kind,
      topic?: string,
      _e?: Encryption_Type
    ) => {
      if (topic !== TOPIC) return;
      try {
        const msg = JSON.parse(new TextDecoder().decode(payload)) as ChatMsg;

        if (dedupe.current.has(msg.id)) return;
        dedupe.current.add(msg.id);

        push(roomKey, { ...msg, senderName: p?.name ?? p?.identity ?? '익명' });
      } catch (e) {
        console.error('Failed to decode chat message:', e); // 오류 로깅
      }
    };

    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [room, roomKey, push]);

  // 송신 시에도 저장소에 낙관적 반영
  const send = useCallback(
    (text: string) => {
      if (!room) return;
      const clean = text.trim();
      if (!clean) return;
      const lp = room.localParticipant;
      const msg: ChatMsg = {
        id: crypto.randomUUID(),
        text: clean,
        ts: Date.now(),
        senderId: lp.identity ?? 'me',
        senderName: lp.name ?? '나',
      };
      room.localParticipant.publishData(
        new TextEncoder().encode(JSON.stringify(msg)),
        { topic: TOPIC }
      );
      push(roomKey, msg);
    },
    [room, roomKey, push]
  );

  const isMe = useCallback(
    (id?: string) => {
      const me = room?.localParticipant.identity;
      return !!id && id === me;
    },
    [room]
  );

  const value = useMemo(() => ({ send, isMe, roomKey }), [send, isMe, roomKey]);
  return (
    <ChatActionsCtx.Provider value={value}>{children}</ChatActionsCtx.Provider>
  );
}
