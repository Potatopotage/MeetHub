import MeetingHeader from '../components/meeting/MeetingHeader';
import PresentationSlide from '../components/meeting/PresentationSlide';
import VideoFeed from '../components/meeting/VideoFeed';
import MeetingControlBar from '../components/meeting/MeetingControlBar';
import Sidebar from '../components/meeting/Sidebar';

function Meeting() {

  return (
    <div className="h-screen flex flex-col bg-gray-800 overflow-hidden relative">
      <Sidebar/>
      {/* Header */}
      <div className="flex-shrink-0 relative z-10">
        <MeetingHeader />
      </div>
      {/* Main: 양옆 px-2, 컬럼 사이 gap-1로 거의 붙어서 */}
      <div className="flex-1 min-h-0 flex flex-row px-20 pt-4 pb-2 gap-1 overflow-hidden w-full justify-center items-center pr-20">
        <div className="flex-[4_1_0%] min-w-0 h-full flex items-stretch bg-white rounded-lg shadow-lg max-w-screen-xl">
          <PresentationSlide />
        </div>
        
        <div className="flex-[3_1_0%] min-w-0 h-full flex flex-col gap-y-1 max-w-[420px]">
            <div className="flex-1 min-h-0 flex">
            <VideoFeed name="김철수" isVideoOn={true} isMuted={false} />
          </div>
          <div className="flex-1 min-h-0 flex">
            <VideoFeed name="이영희" isVideoOn={true} isMuted={true} />
          </div>
        </div>
        
      </div>
      {/* ControlBar (변경 없음) */}
      <div className="flex-shrink-0 relative z-0">
        <MeetingControlBar />
      </div>
    </div>
  );
}



export default Meeting;
