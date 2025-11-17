import { useScrollFadeIn } from '../../hooks/landing/useScrollFadeIn';

function Servicemerit1() {
    const { elementRef: topTextRef, isVisible: topVisible } = useScrollFadeIn({ threshold: 0.1 });
    const { elementRef: bottomTextRef, isVisible: bottomVisible } = useScrollFadeIn({ threshold: 0.1 });

    return (
        <div className="flex flex-col h-full w-full bg-base-card py-16 px-8 md:px-12 lg:px-16 overflow-y-auto overflow-x-hidden">
            {/* Top Section */}
            <div className="flex flex-col md:flex-row items-center justify-between mb-20 md:mb-24 lg:mb-32 md:px-8 lg:px-12">
                {/* Left: Text */}
                <div 
                    ref={topTextRef}
                    className={`flex flex-col items-start md:items-start mb-8 md:mb-0 md:w-1/2 fade-in-left ${topVisible ? 'visible' : ''}`}
                >
                    <h2 className="text-2xl md:text-3xl lg:text-5xl font-bold text-black mb-3">
                        회의, 더이상 적지 마세요.
                    </h2>
                    <h3 className="text-2xl md:text-3xl lg:text-5xl font-bold text-primary-color">
                        영상으로 기록해드립니다.
                    </h3>
                </div>
                {/* Right: Illustration */}
                <div className="md:w-1/2 flex justify-end md:justify-end">
                    <object 
                        data="/landingpage/merrit1.svg" 
                        type="image/svg+xml"
                        aria-label="Meeting illustration"
                        className="w-32 h-32 md:w-40 md:h-40 lg:w-[200px] lg:h-[200px]"
                        style={{
                            marginTop: '32px',
                            marginRight: '20px'
                        }}
                    >
                    </object>
                </div>
            </div>

            {/* Bottom Section */}
            <div className="flex flex-col md:flex-row items-center justify-between md:px-8 lg:px-12">
                {/* Left: Illustration */}
                <div className="md:w-1/2 flex justify-center md:justify-start mb-8 md:mb-0 order-2 md:order-1">
                    <object 
                        data="/landingpage/merrit2.svg" 
                        type="image/svg+xml"
                        aria-label="AI summary illustration"
                        className="w-32 h-32 md:w-40 md:h-40 lg:w-[200px] lg:h-[200px]"
                    >
                    </object>
                </div>
                {/* Right: Text */}
                <div 
                    ref={bottomTextRef}
                    className={`flex flex-col items-start md:items-end md:w-1/2 md:text-right fade-in-right order-1 md:order-2 mb-8 md:mb-0 ${bottomVisible ? 'visible' : ''}`}
                >
                    <h2 className="text-2xl md:text-3xl lg:text-5xl font-bold text-black mb-3">
                        말하기만 해도 괜찮아요.
                    </h2>
                    <h3 className="text-2xl md:text-3xl lg:text-5xl font-bold text-primary-color">
                        AI가 5분마다 자동 요약
                    </h3>
                </div>
            </div>
        </div>
    )
}

export default Servicemerit1;

