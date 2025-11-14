import { useScrollFadeIn } from '../../hooks/landing/useScrollFadeIn';


function Servicemerit2() {
    const { elementRef: topTextRef, isVisible: topVisible } = useScrollFadeIn({ threshold: 0.1 });
    const { elementRef: bottomTextRef, isVisible: bottomVisible } = useScrollFadeIn({ threshold: 0.1 });

    return (
        <div className="flex flex-col min-h-screen w-full bg-base-card py-16 px-8 md:px-16">
            {/* 3번째 장점 */}
            <div className="flex flex-col md:flex-row items-center justify-between md:relative mb-20 md:mb-32">
                <div 
                    ref={topTextRef}
                    className={`flex flex-col items-start md:items-start mb-8 md:mb-0 md:w-2/3 text-left z-10 fade-in-left ${topVisible ? 'visible' : ''}`}
                >
                    <h2 className="text-4xl md:text-5xl font-bold text-black mb-3 text-left whitespace-nowrap">
                        회의 결과, 쓰지 마세요.
                    </h2>
                    <h3 className="text-4xl md:text-5xl font-bold text-primary-color text-left whitespace-nowrap">
                        스크립트와 댓글로 다시보기
                    </h3>
                </div>
                {/* Right: Illustration */}
                <div className="md:w-1/3 flex justify-end md:justify-end md:absolute md:right-8">
                    <img 
                        src="/landingpage/merrit3.svg" 
                        alt="Meeting script illustration"
                        style={{
                            width: '200px',
                            height: '200px',
                            objectFit: 'contain',
                            marginTop: '32px',
                            marginRight: '20px'
                        }}
                    />
                </div>
            </div>
            <div className="flex flex-col md:flex-row items-center justify-between">
                {/* Left: Illustration */}
                <div className="md:w-1/2 flex justify-center md:justify-start mb-8 md:mb-0">
                    <object 
                        data="/landingpage/merrit4.svg" 
                        type="image/svg+xml"
                        aria-label="AI summary illustration"
                        style={{
                            width: '200px',
                            height: '200px'
                        }}
                    >
                    </object>
                </div>
                {/* Right: Text */}
                <div 
                    ref={bottomTextRef}
                    className={`flex flex-col items-start md:items-end md:w-1/2 md:text-right fade-in-right ${bottomVisible ? 'visible' : ''}`}
                >
                    <h2 className="text-4xl md:text-5xl font-bold text-black mb-3">
                        말하기만 해도 괜찮아요.
                    </h2>
                    <h3 className="text-4xl md:text-5xl font-bold text-primary-color">
                        AI가 키워드로 정리해드립니다.
                    </h3>
                </div>
            </div>
        </div>
    )
}

export default Servicemerit2;

