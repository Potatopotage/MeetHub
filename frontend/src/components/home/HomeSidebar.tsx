import { useState } from 'react';

function HomeSidebar() {
  const [expandedFolders, setExpandedFolders] = useState<{ [key: string]: boolean }>({
    '7조': true,
    '8조': false
  });

  const toggleFolder = (folderName: string) => {
    setExpandedFolders(prev => ({
      ...prev,
      [folderName]: !prev[folderName]
    }));
  };

  return (
    <aside className="w-80 bg-white border-r border-gray-300 p-4 flex flex-col justify-between h-full">
      {/* 상단 환영 메시지 + 버튼 */}
      <div>
        <p className="font-bold text-lg mb-4">000 님 환영합니다</p>
        <button className="w-full h-10 bg-black text-white rounded font-medium hover:bg-gray-800 transition-colors">
          회의시작하기
        </button>

        {/* 폴더형 회의 목록 */}
        <div className="mt-6 space-y-4">
          {/* 7조 회의록 */}
          <div>
            <button 
              onClick={() => toggleFolder('7조')}
              className="flex items-center w-full text-left hover:bg-gray-50 p-1 rounded"
            >
              <svg 
                className={`w-4 h-4 mr-2 transition-transform ${expandedFolders['7조'] ? 'rotate-90' : ''}`}
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
              <span className="font-medium">7조 회의록</span>
            </button>
            
            {expandedFolders['7조'] && (
              <ul className="ml-6 mt-2 space-y-1">
                <li className="flex items-center py-1 hover:bg-gray-50 rounded px-2">
                  <svg className="w-4 h-4 mr-2 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">겁나 멋있는 회의</span>
                </li>
                <li className="flex items-center py-1 hover:bg-gray-50 rounded px-2">
                  <svg className="w-4 h-4 mr-2 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">맛있는 점심 메뉴...</span>
                </li>
                <li className="flex items-center py-1 hover:bg-gray-50 rounded px-2">
                  <svg className="w-4 h-4 mr-2 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">오늘은 10층이...</span>
                </li>
              </ul>
            )}
          </div>

          {/* 8조 회의록 */}
          <div>
            <button 
              onClick={() => toggleFolder('8조')}
              className="flex items-center w-full text-left hover:bg-gray-50 p-1 rounded"
            >
              <svg 
                className={`w-4 h-4 mr-2 transition-transform ${expandedFolders['8조'] ? 'rotate-90' : ''}`}
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
              <span className="font-medium">8조 회의록</span>
            </button>
          </div>
        </div>
      </div>

      {/* 하단 유저 설정 */}
      <div className="space-y-2 text-sm">
        <button className="flex items-center w-full text-left hover:bg-gray-50 p-2 rounded">
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
          </svg>
          <span>회원정보 수정</span>
        </button>
        <button className="flex items-center w-full text-left hover:bg-gray-50 p-2 rounded">
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
          </svg>
          <span>로그아웃</span>
        </button>
      </div>
    </aside>
  );
}

export default HomeSidebar;
  