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
    <div className='flex h-full w-full flex-col items-center justify-center overflow-x-hidden bg-base-card'>
      <div className='mb-8 flex flex-col items-center space-y-2'>
        <p className='text-2xl font-bold text-black md:text-4xl lg:text-4xl'>
          {displayText}
          <span className='typing-cursor'>|</span>
        </p>
        <p
          className={`fade-in-up text-lg font-normal text-gray-600 md:text-2xl lg:text-2xl ${isTypingComplete ? 'visible' : ''}`}
        >
          당신의 회의 메이트,{' '}
          <span className='text-2xl font-extrabold text-primary-color md:text-4xl lg:text-4xl'>
            meethub
          </span>
        </p>
      </div>
      <button
        onClick={() => {
          navigate('/home');
        }}
        className={`rounded-full bg-primary-color px-8 py-2 text-base font-normal text-white transition-colors hover:bg-primary-color-hover md:px-12 md:py-2.5 md:text-base lg:px-16 lg:py-3 lg:text-lg`}
      >
        시작하기
      </button>
    </div>
  );
}

export default Visitwebsite;
