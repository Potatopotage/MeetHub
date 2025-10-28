function PresentationSlide() {
  return (
    <div className="bg-white rounded-lg  p-4 md:p-8 overflow-auto">
      {/* Header with logo */}
      <div className="flex flex-col md:flex-row justify-between items-start mb-4 md:mb-8 gap-2">
        <div>
          <h1 className="text-lg md:text-2xl font-bold text-gray-800 mb-2">
            1. 태안교육지원청 일반현황
          </h1>
          <p className="text-sm md:text-base text-gray-500">소제목을 작성해주세요</p>
        </div>
        <div className="text-left md:text-right">
          <div className="text-xs md:text-sm font-semibold text-gray-700">
            충청남도태안교육지원청
          </div>
        </div>
      </div>

      {/* Business Direction Section */}
      <div className="mb-4 md:mb-8">
        <h2 className="text-base md:text-xl font-semibold text-gray-800 mb-4 md:mb-6">
          ● 사업방향
        </h2>
        
        {/* Timeline */}
        <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-2">
          {/* 2020 */}
          <div className="text-center flex-1 min-w-[80px]">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-200 rounded-full flex items-center justify-center mb-2 mx-auto">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-xs md:text-base">🏢</span>
              </div>
            </div>
            <div className="text-xs md:text-sm font-semibold text-gray-800">2020</div>
            <div className="text-xs text-gray-600 hidden md:block">오픈뱅크 설립</div>
          </div>

          {/* 2021 */}
          <div className="text-center flex-1 min-w-[80px]">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-200 rounded-full flex items-center justify-center mb-2 mx-auto">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-xs md:text-base">💻</span>
              </div>
            </div>
            <div className="text-xs md:text-sm font-semibold text-gray-800">2021</div>
            <div className="text-xs text-gray-600 hidden md:block">개발연구소 설립</div>
          </div>

          {/* 2022 */}
          <div className="text-center flex-1 min-w-[80px]">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-200 rounded-full flex items-center justify-center mb-2 mx-auto">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-xs md:text-base">📝</span>
              </div>
            </div>
            <div className="text-xs md:text-sm font-semibold text-gray-800">2022</div>
            <div className="text-xs text-gray-600 hidden md:block">벤처 기업인증</div>
          </div>

          {/* 2023 */}
          <div className="text-center flex-1 min-w-[80px]">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-200 rounded-full flex items-center justify-center mb-2 mx-auto">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-xs md:text-base">📱</span>
              </div>
            </div>
            <div className="text-xs md:text-sm font-semibold text-gray-800">2023</div>
            <div className="text-xs text-gray-600 hidden md:block">솔루션 개발</div>
          </div>

          {/* 2035 */}
          <div className="text-center flex-1 min-w-[80px]">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-200 rounded-full flex items-center justify-center mb-2 mx-auto">
              <div className="w-8 h-8 md:w-12 md:h-12 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-xs md:text-base">🏙️</span>
              </div>
            </div>
            <div className="text-xs md:text-sm font-semibold text-gray-800">2035</div>
            <div className="text-xs text-gray-600 hidden md:block">코스닥 상장</div>
          </div>
        </div>

        {/* Content points */}
        <div className="space-y-2 md:space-y-3">
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
            <p className="text-xs md:text-sm text-gray-600">본문 내용을 잘 정리해서 입력해주세요.</p>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
            <p className="text-xs md:text-sm text-gray-600">본문 내용을 잘 정리해서 입력해주세요.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PresentationSlide;
