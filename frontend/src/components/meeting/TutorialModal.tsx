import { useEffect, useRef, useState } from 'react';
import { SkipForward } from 'lucide-react';
import { getHighlightBottomCenter, type TutorialStep } from '../../hooks/meeting/useTutorialSteps';

// 튜토리얼 모달props(순서변수)
interface TutorialModalProps {
  steps: TutorialStep[];
  currentStep: number;
  onNext: () => void;
  onSkip: () => void;
  onPrev: () => void;
}

// 튜토리얼 모달 컴포넌트 시작 
export default function TutorialModal({
  steps,
  currentStep,
  onNext,
  onSkip,
  onPrev,
}: TutorialModalProps) {
  const step = steps[currentStep];
  // 좌표값 숫자로 파싱 
  const { left = 0, top = 0, width = 0, height = 0 } = step.highlightStyle;
  const rectLeft =
    typeof left === 'number' ? left : parseFloat(String(left)) || 0;
  const rectTop = typeof top === 'number' ? top : parseFloat(String(top)) || 0;
  const rectWidth =
    typeof width === 'number' ? width : parseFloat(String(width)) || 0;
  const rectHeight =
    typeof height === 'number' ? height : parseFloat(String(height)) || 0;
  // borderRadius 값을 숫자로 변환하여 파싱 
  const borderRadiusValue = step.highlightStyle.borderRadius ?? 0;
  const rectRadius =
    typeof borderRadiusValue === 'number'
      ? borderRadiusValue
      : parseFloat(String(borderRadiusValue)) || 0;
  // 모달 DOM 요소 참조를 위한 ref
  const modalRef = useRef<HTMLDivElement>(null);
  // 모달의 중심 좌표를 저장하는 상태(x, y 좌표) 
  const [modalCenter, setModalCenter] = useState<{
    x: number;
    y: number;
  } | null>(null);

  // 모달 위치 측정 후 중심 좌표 계산 
  useEffect(() => {
    // 모달 위치 측정 함수 
    const measure = () => {
      if (!modalRef.current) return;
      // rect.left,rect.width,rect.top 등 위치와 크기 정보를 가져옴 
      const rect = modalRef.current.getBoundingClientRect();
      // 모달의 중심 좌표를 상태에 저장 
      setModalCenter({
        x: rect.left + rect.width / 2,
        y: rect.top, // 안내 창 상단 중앙
      });
    };
    // 위치측정 함수 실행 
    measure();
    // 화면변경시 모달 위치 재계산하는 함수 
    window.addEventListener('resize', measure);
    // 컴포넌트 언마운트 시 이벤트 리스너 제거 - 성능 최적화 
    return () => window.removeEventListener('resize', measure);
  }, [currentStep]);

  // modalPosition이 없을 때는 flex로 중앙 하단 배치
  const containerClass = step.modalPosition
    ? 'fixed inset-0 z-[2000]'
    : 'fixed inset-0 z-[2000] flex items-end justify-center pb-24';

  return (
    <div className={containerClass}>
      {/* SVG 마스크로 하이라이트 영역 제외하고 어둡게 */}
      <svg
        className='pointer-events-none fixed inset-0 h-full w-full'
        aria-hidden='true'
      >
        <defs>
          <mask id='mask'>
            <rect width='100%' height='100%' fill='white' />
            <rect
              x={left}
              y={top}
              width={width}
              height={height}
              rx={rectRadius}
              ry={rectRadius}
              fill='black'
            />
          </mask>
        </defs>
        <rect
          width='100%'
          height='100%'
          fill='rgba(0, 0, 0, 0.4)'
          mask='url(#mask)'
        />
        {/* 하이라이트 박스 테두리 */}
        {rectWidth > 0 && rectHeight > 0 && (
          <rect
            x={rectLeft}
            y={rectTop}
            width={rectWidth}
            height={rectHeight}
            rx={rectRadius}
            ry={rectRadius}
            fill='none'
            className='text-primary-color'
            stroke='currentColor'
            strokeWidth='2'
          />
        )}
        {modalCenter && rectWidth > 0 && rectHeight > 0 && (
          <>
            <line
              // 시작점 x,y (lineStartPosition에 따라 상단 또는 하단 중앙)
              x1={rectLeft + rectWidth / 2}
              y1={
                step.lineStartPosition === 'bottom'
                  ? getHighlightBottomCenter(step.highlightStyle).y
                  : rectTop
              }
              // 끝점 x,y
              x2={modalCenter.x}
              y2={modalCenter.y}
              className='text-primary-color'
              stroke='currentColor'
              strokeOpacity='0.95'
              strokeWidth='2.5'
              strokeDasharray='4 4'
            />
          </>
        )}
      </svg>

      {/* 하이라이트 테두리 */}
      <div
        className='pointer-events-none absolute z-[2001]'
        style={step.highlightStyle}
      />

      <div
        ref={modalRef}
        className='relative z-[1002] flex w-96 flex-col items-center rounded bg-white p-6 shadow-lg'
        style={
          step.modalPosition ? { position: 'fixed', ...step.modalPosition } : {}
        }
      >
        {/* 상단 우측 Skip 버튼 */}
        <button
          className='absolute right-3 top-3 px-3 py-1 text-sm font-medium text-gray-600 transition hover:text-gray-900'
          onClick={onSkip}
        >
          <span>Skip</span>
          <SkipForward className='ml-1 inline h-3 w-3 -translate-y-[1px]' />
        </button>
        <h3 className='mb-2 w-full text-left font-bold'>{step.title}</h3>
        <div className='mb-4 w-full text-left'>{step.content}</div>
        <div className='flex w-full items-center justify-between'>
          {/* 현재/총 개수 - 가운데 */}
          <div className='flex select-none items-center gap-1 font-medium text-gray-700'>
            <span>{currentStep + 1}</span>
            <span>/</span>
            <span>{steps.length}</span>
          </div>

          {/* 이전 / 다음 버튼 */}
          <div className='flex gap-2'>
            <button
              className={`btn-prev flex h-8 w-8 items-center justify-center rounded bg-primary-color font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50`}
              onClick={onPrev}
              disabled={currentStep === 0}
              aria-label='이전'
            >
              &lt;
            </button>
            <button
              className={`btn-next flex items-center justify-center rounded bg-primary-color text-white transition hover:bg-primary-color-hover ${currentStep < steps.length - 1 ? 'h-8 w-8 font-bold' : 'h-8 w-auto px-4 font-normal'}`}
              onClick={onNext}
              aria-label='다음'
            >
              {currentStep < steps.length - 1 ? '>' : '완료'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
