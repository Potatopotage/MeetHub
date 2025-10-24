import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  readonly title?: string;
  readonly showBackButton?: boolean;
  readonly onBackClick?: () => void;
}

function Header({
  title = 'MeetHub',
  showBackButton = false,
  onBackClick,
}: HeaderProps) {
  const navigate = useNavigate();

  const handleBackClick = () => {
    if (onBackClick) {
      onBackClick();
    } else {
      navigate(-1);
    }
  };

  return (
    <header className='bg-gray-800 text-white'>
      <div className='flex items-center px-4 py-4'>
        {showBackButton && (
          <button
            onClick={handleBackClick}
            className='flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-700 mr-3'
            aria-label='뒤로가기'
          >
            <svg
              xmlns='http://www.w3.org/2000/svg'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
              className='h-5 w-5 shrink-0'
            >
              <path d='M15 18l-6-6 6-6' />
            </svg>
          </button>
        )}
        
        {/* 햄버거 메뉴 아이콘 */}
        <button className='flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-700 mr-3'>
          <svg
            xmlns='http://www.w3.org/2000/svg'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
            className='h-5 w-5'
          >
            <line x1='3' y1='6' x2='21' y2='6'></line>
            <line x1='3' y1='12' x2='21' y2='12'></line>
            <line x1='3' y1='18' x2='21' y2='18'></line>
          </svg>
        </button>

        <h1 className='text-lg font-medium'>
          {title}
        </h1>
      </div>
    </header>
  );
}

export default Header;