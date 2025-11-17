import { useTyping } from '../../hooks/landing/useTyping';
import { useNavigate } from 'react-router-dom';

function Visitwebsite() {
  const fullText = '회의에만 집중할 수 있도록,';
  const navigate = useNavigate();
  const displayText = useTyping({
    text: fullText,
    speed: 100,
  });

  const isTypingComplete = displayText.length === fullText.length;

  return (
    <div className='flex h-full w-full flex-col items-center justify-center bg-base-card overflow-x-hidden'>
      <div className='mb-8 flex flex-col items-center space-y-2'>
        <p className='text-2xl md:text-4xl lg:text-4xl font-bold text-black'>
          {displayText}
          <span className='typing-cursor'>|</span>
        </p>
        <p
          className={`fade-in-up text-lg md:text-2xl lg:text-2xl font-normal text-gray-600 ${isTypingComplete ? 'visible' : ''}`}
        >
          당신의 회의 메이트,{' '}
          <span className='text-2xl md:text-4xl lg:text-4xl font-extrabold text-primary-color'>
            meethub
          </span>
        </p>
      </div>
      <button
        onClick={() => {
          navigate('/signin');
        }}
        className={`fade-in-up rounded-full bg-primary-color px-8 md:px-12 lg:px-16 py-2 md:py-2.5 lg:py-3 text-base md:text-base lg:text-lg font-normal text-white transition-colors hover:bg-primary-color-hover ${isTypingComplete ? 'visible' : ''}`}
      >
        시작하기
      </button>
    </div>
  );
}

export default Visitwebsite;
