import { Send } from 'lucide-react';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useChatStore } from '../../store/useChatStore';
import { useChatActions } from '../../hooks/meeting/useLivekitChatBridge';
import type { ChatMsg } from '../../store/useChatStore';
import { formatTime } from '../../utils/time';

const EMPTY_MESSAGES: ChatMsg[] = [];

const ChatPanel = () => {
  const { send, isMe, roomKey } = useChatActions();

  const selectMessages = useCallback(
    (s: { byRoom: Record<string, any[]> }) =>
      s.byRoom[roomKey] || EMPTY_MESSAGES,
    [roomKey]
  );
  const messages = useChatStore(selectMessages);

  const [chatMessage, setChatMessage] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [messages.length]);

  const handleSend = () => {
    if (!chatMessage.trim()) return;
    send(chatMessage);
    setChatMessage('');
  };

  return (
    <div
      ref={ref}
      className='scrollbar-hide flex h-full min-h-0 flex-col overflow-y-auto'
    >
      <div className='flex-1 space-y-2'>
        <div className='flex flex-col gap-2'>
          {messages.map((m) => {
            const mine = isMe(m.senderId);
            return (
              <div
                key={m.id}
                className={`flex gap-2 ${mine ? 'justify-end' : 'justify-start'}`}
              >
                {/* 나의 메시지일 경우 */}
                {mine && (
                  <>
                    <span className='self-end text-xs text-gray-400'>
                      {' '}
                      {formatTime(m.ts)}
                    </span>
                    <div
                      className={`max-w-[80%] rounded-lg p-2 ${mine ? 'bg-blue-600' : 'bg-gray-700'} text-white`}
                    >
                      <p className='whitespace-pre-wrap break-words text-sm'>
                        {m.text}
                      </p>
                    </div>
                  </>
                )}

                {!mine && (
                  <>
                    <div className='flex items-start gap-2'>
                      <div className='flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-500 text-sm text-white'>
                        {(m.senderName ?? '익명').charAt(0)}
                      </div>
                      <div
                        className={`max-w-[80%] rounded-lg p-2 ${mine ? 'bg-blue-00' : 'bg-gray-700'} text-white`}
                      >
                        <p className='mb-0.5 text-[12px] text-gray-200'>
                          {m.senderName ?? m.senderId}
                        </p>
                        <p className='whitespace-pre-wrap break-words text-sm'>
                          {m.text}
                        </p>
                      </div>
                    </div>
                    <span className='self-end text-xs text-gray-400'>
                      {formatTime(m.ts)}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className='sticky bottom-0 mt-4 flex gap-2 border-t border-gray-300/70 py-3'>
        <input
          value={chatMessage}
          onChange={(e) => setChatMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder='메시지를 입력하세요...'
          className='flex-1 rounded-lg border border-gray-300 bg-gray-700 px-3 py-2 text-sm text-gray-100 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none'
        />
        <button
          onClick={handleSend}
          className='flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700'
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
};
export default ChatPanel;
