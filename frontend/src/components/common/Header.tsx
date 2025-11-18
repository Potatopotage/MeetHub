import { Link } from 'react-router-dom';

interface HeaderProps {
  readonly title?: string;
  readonly onMenuClick?: () => void;
}

function Header({ title = 'MeetHub', onMenuClick }: HeaderProps) {
  return (
    <header className='hidden bg-gray-800 text-white max-[768px]:block max-[768px]:bg-dark-background'>
      <div className='flex items-center justify-between px-4 py-4 max-[768px]:bg-dark-background'>
        <Link to='/home' className='transition-opacity hover:opacity-80'>
          <h1 className='text-md font-extrabold'>{title}</h1>
        </Link>
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className='flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-700 lg:hidden'
            aria-label='메뉴 열기'
          >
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
        )}
      </div>
    </header>
  );
}

export default Header;
