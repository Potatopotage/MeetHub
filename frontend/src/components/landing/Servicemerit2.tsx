import { useScrollFadeIn } from '../../hooks/landing/useScrollFadeIn';


function Servicemerit2() {
    const { elementRef: topTextRef, isVisible: topVisible } = useScrollFadeIn({ threshold: 0.1 });
    const { elementRef: bottomTextRef, isVisible: bottomVisible } = useScrollFadeIn({ threshold: 0.1 });

    return (
        <div className="flex flex-col h-full w-full bg-base-card py-16 px-8 md:px-12 lg:px-16 overflow-y-auto overflow-x-hidden justify-center">
            {/* 3번째 장점 */}
            <div className="flex flex-col md:flex-row items-center justify-between md:relative mb-20 md:mb-24 lg:mb-32 md:px-8 lg:px-12">
                <div 
                    ref={topTextRef}
                    className={`flex flex-col items-start md:items-start mb-8 md:mb-0 md:w-2/3 text-left z-10 fade-in-left order-1 md:order-1 ${topVisible ? 'visible' : ''}`}
                >
                    <h2 className="text-2xl md:text-3xl lg:text-5xl font-bold text-black mb-3 text-left md:whitespace-nowrap">
                        회의 결과, 쓰지 마세요.
                    </h2>
                    <h3 className="text-2xl md:text-3xl lg:text-5xl font-bold text-primary-color text-left md:whitespace-nowrap">
                        스크립트와 댓글로 다시보기
                    </h3>
                </div>
                {/* Right: Illustration */}
                <div className="md:w-1/3 flex justify-end md:justify-end md:absolute md:right-8 order-2 md:order-2">
                    <object 
                            data="/landingpage/merrit3.svg" 
                            type="image/svg+xml"
                            aria-label="AI summary illustration"
                            className="w-32 h-32 md:w-40 md:h-40 lg:w-[200px] lg:h-[200px]"
                        >
                        </object>
                </div>
            </div>
            <div className="flex flex-col md:flex-row items-center justify-between md:px-8 lg:px-12">
                {/* Left: Illustration */}
                <div className="md:w-1/2 flex justify-center md:justify-start mb-8 md:mb-0 order-2 md:order-1">
                    <object 
                        data="/landingpage/merrit4.svg" 
                        type="image/svg+xml"
                        aria-label="AI summary illustration"
                        className="w-32 h-32 md:w-40 md:h-40 lg:w-[200px] lg:h-[200px]"
                    >
                    </object>
                </div>
                {/* Right: Text */}
                <div 
                    ref={bottomTextRef}
                    className={`flex flex-col items-start md:items-end md:w-1/2 md:text-right fade-in-right order-1 md:order-2 mb-8 md:mb-0 md:mt-8 ${bottomVisible ? 'visible' : ''}`}
                >
                    <h2 className="text-2xl md:text-3xl lg:text-5xl font-bold text-black mb-3">
                        말하기만 해도 괜찮아요.
                    </h2>
                    <h3 className="text-2xl md:text-3xl lg:text-5xl font-bold text-primary-color md:whitespace-nowrap">
                        AI가 키워드로 정리해드립니다.
                    </h3>
                </div>
            </div>
        </div>
    )
}

export default Servicemerit2;

