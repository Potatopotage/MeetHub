import { useTyping } from '../../hooks/landing/useTyping';

function Visitwebsite() {
    const fullText = "회의에만 집중할 수 있도록,";
    const displayText = useTyping({ 
        text: fullText,
        speed: 100 
    });
    
    const isTypingComplete = displayText.length === fullText.length;

    return (
        <div className="flex flex-col items-center justify-center min-h-screen w-full bg-base-card">
            <div className="flex flex-col items-center space-y-2 mb-8">
                <p className="text-4xl font-bold text-black">
                    {displayText}
                    <span className="typing-cursor">|</span>
                </p>
                <p className={`text-2xl font-normal text-gray-600 fade-in-up ${isTypingComplete ? 'visible' : ''}`}>
                    당신의 회의 메이트, <span className="text-4xl font-extrabold text-primary-color">meethub</span>
                </p>
            </div>
            <button className={`bg-primary-color text-white px-16 py-3 rounded-full text-lg font-normal hover:bg-primary-color-hover transition-colors fade-in-up ${isTypingComplete ? 'visible' : ''}`}>
                시작하기
            </button>
        </div>
    )
}

export default Visitwebsite;