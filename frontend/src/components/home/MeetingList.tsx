import { useState } from 'react';

function MeetingList() {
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
    <section className="flex-1 bg-white p-6">
      <h2 className="text-lg font-semibold mb-4">회의목록</h2>
      <hr className="border-gray-300 mb-6" />

      {/* 폴더형 리스트 + 회의 상세 항목 */}
      <div className="space-y-4">
        {/* 7조 회의록 */}
        <div>
          <button 
            onClick={() => toggleFolder('7조')}
            className="flex items-center w-full text-left hover:bg-gray-50 p-2 rounded"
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
            <ul className="ml-6 mt-2 space-y-2">
              <li className="flex items-center justify-between py-2 hover:bg-gray-50 rounded px-2">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">겁나 멋있는 회의</span>
                </div>
              </li>
              <li className="flex items-center justify-between py-2 hover:bg-gray-50 rounded px-2">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">맛있는 점심 메뉴 생각하기</span>
                </div>
                <span className="text-xs text-gray-500">2025-10-20</span>
              </li>
              <li className="flex items-center justify-between py-2 hover:bg-gray-50 rounded px-2">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">오늘은 10층이 맛있대요</span>
                </div>
                <span className="text-xs text-gray-500">2025-10-20</span>
              </li>
            </ul>
          )}
        </div>

        {/* 8조 회의록 */}
        <div>
          <button 
            onClick={() => toggleFolder('8조')}
            className="flex items-center w-full text-left hover:bg-gray-50 p-2 rounded"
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
          
          {expandedFolders['8조'] && (
            <ul className="ml-6 mt-2 space-y-2">
              <li className="flex items-center justify-between py-2 hover:bg-gray-50 rounded px-2">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                  </svg>
                  <span className="text-sm">8조 회의록</span>
                </div>
                <span className="text-xs text-gray-500">2025-10-20</span>
              </li>
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default MeetingList;
  