import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 회의 리포트 이동을 위한 더미 데이터
const dummyFolders = [
  {
    id: 'folder-7',
    name: '7조 회의록',
    meetings: [
      { id: 'a1b2-c3d4-e5f6', title: '겁나 멋있는 회의' },
      { id: 'g1h2-i3j4-k5l6', title: '맛있는 점심 메뉴...' },
      { id: 'm1n2-o3p4-q5r6', title: '오늘은 10층이...' },
    ],
  },
  {
    id: 'folder-8',
    name: '8조 회의록',
    meetings: [{ id: 'z9y8-x7w6-v5u4', title: '8조 정기 스터디' }],
  },
];

function MeetingList() {
  const [expandedFolders, setExpandedFolders] = useState<{
    [key: string]: boolean;
  }>({
    '7조': true,
    '8조': false,
  });

  const navigate = useNavigate();

  // 폴더 토글 함수
  const toggleFolder = (folderName: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderName]: !prev[folderName],
    }));
  };

  // 리포트 이동 함수
  const handleMeetingClick = (meetingId: string) => {
    navigate(`/reports/${meetingId}`);
  };

  return (
    <section className='flex-1 bg-white p-6'>
      <h2 className='mb-4 text-lg font-semibold'>회의목록</h2>
      <hr className='mb-6 border-gray-300' />

      {/* 폴더형 리스트 + 회의 상세 항목 */}
      <div className='space-y-4'>
        {dummyFolders.map((folder) => (
          <div key={folder.id}>
            <button
              onClick={() => toggleFolder(folder.name)}
              className='flex w-full items-center rounded p-1 text-left hover:bg-gray-50'
            >
              <svg
                className={`mr-2 h-4 w-4 transition-transform ${expandedFolders[folder.name] ? 'rotate-90' : ''}`}
                fill='currentColor'
                viewBox='0 0 20 20'
              >
                <path
                  fillRule='evenodd'
                  d='M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z'
                  clipRule='evenodd'
                />
              </svg>
              <svg
                className='mr-2 h-4 w-4'
                fill='currentColor'
                viewBox='0 0 20 20'
              >
                <path d='M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z' />
              </svg>
              <span className='font-medium'>{folder.name}</span>
            </button>

            {expandedFolders[folder.name] && (
              <ul className='ml-6 mt-2 space-y-1'>
                {folder.meetings.map((meeting) => (
                  <li
                    key={meeting.id}
                    onClick={() => handleMeetingClick(meeting.id)}
                    className='flex cursor-pointer items-center rounded px-2 py-1 hover:bg-gray-50' // cursor-pointer 추가
                  >
                    <svg
                      className='mr-2 h-4 w-4 text-gray-500'
                      fill='currentColor'
                      viewBox='0 0 20 20'
                    >
                      <path
                        fillRule='evenodd'
                        d='M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z'
                        clipRule='evenodd'
                      />
                    </svg>
                    <span className='text-sm'>{meeting.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export default MeetingList;
