import { useState } from 'react';
import MeetingShareModal from './MeetingShareModal'
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  CircleSmall, 
  Upload,  
  Square,
  X,
  ClosedCaption,
} from 'lucide-react';

function MeetingControlBar() {
  //사용자 마이크 상태관리 
  const [isMuted, setIsMuted] = useState(false);
  // 사용자 웹캠 상태관리 
  const [isVideoOn, setIsVideoOn] = useState(false);
  // 화면 녹화 상태관리 
  const [isRecordOn, setIsRecordOn] = useState(false);
  // 공유 모달창 상태관리 
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
  };

  const handleVideoToggle = () => {
    setIsVideoOn(!isVideoOn);
  };
  
  const handleRecordToggle = () => {
    setIsRecordOn(!isRecordOn);
  }
  return (
    <div className="bg-gray-800 px-3 md:px-6 py-3 h-16 md:h-auto">
      <div className="max-w-6xl mx-auto h-full flex items-center">
        <div className="flex items-center justify-between w-full gap-2">
          {/* Center - Meeting status and controls */}
          <div className="flex items-center space-x-1 md:space-x-4 flex-1 justify-center overflow-x-auto">
            <button className="w-9 h-9 md:w-10 md:h-10 rounded-full border border-gray-600 flex items-center justify-center hover:bg-gray-700 transition-colors">
              <ClosedCaption className="w-4 h-4 md:w-5 md:h-5 text-white flex-shrink-0" />
            </button>
            {/* Microphone button */}
            <button 
              onClick={handleMuteToggle}
              className="w-9 h-9 md:w-auto md:h-10 flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 rounded-full border border-gray-600 hover:bg-gray-700 transition-colors flex-shrink-0"
            >
              {isMuted ? (
                <MicOff className="w-4 h-4 md:w-5 md:h-5 text-white" />
              ) : (
                <Mic className="w-4 h-4 md:w-5 md:h-5 text-white" />
              )}
              <span className="hidden md:inline text-sm font-medium text-white">
                {isMuted ? '음소거 해제' : '음소거'}
              </span>
            </button>

            {/* Video button */}
            <button 
              onClick={handleVideoToggle}
              className="w-9 h-9 md:w-auto md:h-10 flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 rounded-full border border-gray-600 hover:bg-gray-700 transition-colors flex-shrink-0"
            >
              {isVideoOn ? (
                <Video className="w-4 h-4 md:w-5 md:h-5 text-white" />
              ) : (
                <VideoOff className="w-4 h-4 md:w-5 md:h-5 text-white" />
              )}
              <span className="hidden md:inline text-sm font-medium text-white">
                {isVideoOn ? '비디오 중지' : '비디오 시작'}
              </span>
            </button>

            {/* 녹화버튼 */}
            <button 
              onClick={handleRecordToggle}
              className="w-9 h-9 md:w-auto md:h-10 flex items-center space-x-1 md:space-x-2 px-3 md:px-4 py-2 rounded-full border border-gray-600 hover:bg-gray-700 transition-colors flex-shrink-0"
            >
              {isRecordOn ? (
                <Square className="w-4 h-4 md:w-5 md:h-5 text-white" />
              ) : (
                <CircleSmall className="w-4 h-4 md:w-5 md:h-5 text-white" />
              )}
              <span className="hidden md:inline text-sm font-medium text-white">
                {isRecordOn ? '녹화 중지' : '녹화 시작'}
              </span>
            </button>

            {/* Upload/Share button */}
            <button
              className="flex w-9 h-9 md:w-10 md:h-10 rounded-full border border-gray-600 items-center justify-center hover:bg-gray-700 transition-colors flex-shrink-0"
              onClick={() => setIsModalOpen(true)}
            >
              <Upload className="w-4 h-4 md:w-5 md:h-5 text-white flex-shrink-0" />
            </button>
            <MeetingShareModal
              open={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              urlToShare={"https://example.com"}  // 실제 공유할 URL 링크
            />
            {/* 회의 화면 종료 버튼*/}
            <button className="flex w-9 h-9 md:w-10 md:h-10 rounded-full bg-red-600 items-center justify-center hover:bg-red-700 transition-colors">
              <X className="w-4 h-4 md:w-5 md:h-5 text-white flex-shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MeetingControlBar;
