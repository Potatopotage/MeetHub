import { useState, useRef, useEffect } from "react";
import { SquareChartGantt, MessageSquare, Contact, X, Send, Mic, MicOff, Video, VideoOff } from "lucide-react";

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState<string>("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, sender: "김철수", text: "안녕하세요!", isMe: false },
    { id: 2, sender: "나", text: "네, 안녕하세요!", isMe: true },
  ]);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // 메시지가 추가될 때마다 스크롤을 맨 아래로 이동
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const menuItems = [
    { id: "contact", icon: Contact, label: "참가자" },
    { id: "chat", icon: MessageSquare, label: "채팅" },
    { id: "summary", icon: SquareChartGantt, label: "회의록요약" },
  ];

  const handleItemClick = (id: string) => {
    if (activeItem === id && isExpanded) {
      // 같은 아이콘을 다시 클릭하면 닫기
      setIsExpanded(false);
      setActiveItem("");
    } else {
      // 다른 아이콘을 클릭하면 해당 내용 표시
      setActiveItem(id);
      setIsExpanded(true);
    }
  };

  const handleClose = () => {
    setIsExpanded(false);
    setActiveItem("");
  };

  const handleSendMessage = () => {
    if (chatMessage.trim()) {
      // 새 메시지 추가
      const newMessage = {
        id: messages.length + 1,
        sender: "나",
        text: chatMessage,
        isMe: true,
      };
      setMessages([...messages, newMessage]);
      setChatMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  // 아이콘별 사이드바 내용 렌더링
  const renderSidebarContent = () => {
    switch (activeItem) {
    // 참가자 목록 
      case "contact":
        const participants = [
          { id: 1, name: "김철수", isPresenter: true, isMuted: false, isVideoOn: true },
          { id: 2, name: "이영희", isPresenter: false, isMuted: true, isVideoOn: true },
          { id: 3, name: "박민수", isPresenter: false, isMuted: false, isVideoOn: false },
          { id: 4, name: "최지영", isPresenter: false, isMuted: true, isVideoOn: true },
        ];

        const presenters = participants.filter(p => p.isPresenter);
        const regularParticipants = participants.filter(p => !p.isPresenter);

        return (
          <div className="space-y-4 overflow-y-auto flex-1">
            {/* 발표자 섹션 */}
            {presenters.length > 0 && (
              <div>
                <div className="text-white text-sm font-semibold mb-3 flex items-center gap-2">
                  <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
                  발표자 ({presenters.length})
                </div>
                <div className="space-y-2">
                  {presenters.map((participant) => (
                    <div 
                      key={participant.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-lg bg-gray-700/50 hover:bg-gray-700 cursor-pointer transition-colors"
                    >
                      {/* 이름 */}
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="text-white font-medium text-sm">{participant.name}</span>
                      </div>
                      
                      {/* 상태 아이콘 */}
                      <div className="flex items-center gap-1">
                        {participant.isMuted ? (
                          <MicOff size={16} className="text-red-400" />
                        ) : (
                          <Mic size={16} className="text-green-400" />
                        )}
                        {participant.isVideoOn ? (
                          <Video size={16} className="text-green-400" />
                        ) : (
                          <VideoOff size={16} className="text-gray-400" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 참가자 섹션 */}
            <div>
              <div className="text-white text-sm font-semibold mb-3 flex items-center gap-2">
                <div className="w-1 h-4 bg-gray-500 rounded-full"></div>
                참가자 ({regularParticipants.length})
              </div>
              <div className="space-y-2">
                {regularParticipants.map((participant) => (
                  <div 
                    key={participant.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-gray-700/30 hover:bg-gray-700 cursor-pointer transition-colors"
                  >
                    {/* 이름 */}
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-white font-medium text-sm">{participant.name}</span>
                    </div>
                    
                    {/* 상태 아이콘 */}
                    <div className="flex items-center gap-1">
                      {participant.isMuted ? (
                        <MicOff size={16} className="text-red-400" />
                      ) : (
                        <Mic size={16} className="text-green-400" />
                      )}
                      {participant.isVideoOn ? (
                        <Video size={16} className="text-green-400" />
                      ) : (
                        <VideoOff size={16} className="text-gray-400" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case "chat":
        return (
          <div className="flex flex-col h-[calc(100vh-200px)]">
            <div ref={chatContainerRef} className="space-y-2 flex-1 overflow-y-auto scrollbar-hide">
              <div className="flex flex-col gap-2">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-2 ${message.isMe ? "justify-end" : ""}`}
                  >
                    {!message.isMe && (
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0">
                        {message.sender.charAt(0)}
                      </div>
                    )}
                    <div
                      className={`rounded-lg p-2 max-w-[80%] ${
                        message.isMe ? "bg-blue-600" : "bg-gray-700"
                      }`}
                    >
                      <p className="text-white text-xs">{message.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* 채팅 입력창 */}
            <div className="flex gap-2 mt-4 pb-4">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="메시지를 입력하세요..."
                className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSendMessage}
                className="w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center justify-center transition-colors"
              >
                <Send size={16} className="text-white" />
              </button>
            </div>
          </div>
        );
      case "summary":
        return (
          <div className="space-y-2">
            <div className="space-y-3">
              <div className="bg-gray-700 rounded-lg p-3">
                <h3 className="text-white font-medium text-sm mb-2">회의 내용</h3>
                <p className="text-gray-300 text-xs">• 태안교육지원청 일반현황 논의</p>
                <p className="text-gray-300 text-xs">• 사업방향 확인</p>
                <p className="text-gray-300 text-xs">• 2020-2035 타임라인 검토</p>
              </div>
              <div className="bg-gray-700 rounded-lg p-3">
                <h3 className="text-white font-medium text-sm mb-2">참가자</h3>
                <p className="text-gray-300 text-xs">• 김철수 (발표자)</p>
                <p className="text-gray-300 text-xs">• 이영희 (참석자)</p>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* 확장된 사이드바 */}
      {isExpanded && (
        <aside className="absolute right-16 top-0 h-full w-80 bg-gray-800 flex flex-col pt-16 px-4 gap-4 rounded-l-[16px] z-10 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white text-lg font-semibold">
              {menuItems.find(item => item.id === activeItem)?.label || "메뉴"}
            </h2>
            <button
              onClick={handleClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-700 text-white"
            >
              <X size={16} />
            </button>
          </div>
          
          {renderSidebarContent()}
        </aside>
      )}

      {/* 기본 사이드바 */}
      <aside className="absolute right-0 top-0 h-full w-16 bg-black flex flex-col items-center pt-24 gap-4 rounded-l-[16px] z-0">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              className={`w-10 h-10 flex items-center justify-center rounded-lg transition-all hover:bg-gray-900 ${
                isActive ? "text-white bg-gray-800" : "text-white"
              }`}
              aria-label={item.label}
            >
              <Icon size={20} strokeWidth={2} />
            </button>
          );
        })}
      </aside>
    </>
  );
}
