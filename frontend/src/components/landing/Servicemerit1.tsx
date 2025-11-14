import { useScrollFadeIn } from '../../hooks/landing/useScrollFadeIn';

function Servicemerit1() {
    const { elementRef: topTextRef, isVisible: topVisible } = useScrollFadeIn({ threshold: 0.1 });
    const { elementRef: bottomTextRef, isVisible: bottomVisible } = useScrollFadeIn({ threshold: 0.1 });

    return (
        <div className="flex flex-col min-h-screen w-full bg-base-card py-16 px-8 md:px-16">
            {/* Top Section */}
            <div className="flex flex-col md:flex-row items-center justify-between mb-20 md:mb-32">
                {/* Left: Text */}
                <div 
                    ref={topTextRef}
                    className={`flex flex-col items-start md:items-start mb-8 md:mb-0 md:w-1/2 fade-in-left ${topVisible ? 'visible' : ''}`}
                >
                    <h2 className="text-4xl md:text-5xl font-bold text-black mb-3">
                        회의, 더이상 적지 마세요.
                    </h2>
                    <h3 className="text-4xl md:text-5xl font-bold text-primary-color">
                        영상으로 기록해드립니다.
                    </h3>
                </div>
                {/* Right: Illustration */}
                <div className="md:w-1/2 flex justify-end md:justify-end">
                    <object 
                        data="/landingpage/merrit1.svg" 
                        type="image/svg+xml"
                        aria-label="Meeting illustration"
                        style={{
                            width: '200px',
                            height: '200px',
                            marginTop: '32px',
                            marginRight: '20px'
                        }}
                    >
                    </object>
                </div>
            </div>

            {/* Bottom Section */}
            <div className="flex flex-col md:flex-row items-center justify-between">
                {/* Left: Illustration */}
                <div className="md:w-1/2 flex justify-center md:justify-start mb-8 md:mb-0">
                    <object 
                        data="/landingpage/merrit2.svg" 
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
                        AI가 5분마다 자동 요약
                    </h3>
                </div>
            </div>
        </div>
    )
}

export default Servicemerit1;

