import React from 'react';

interface TutorialModalProps {
  steps: Array<{
    title: string;
    content: string;
    highlightStyle: React.CSSProperties;
  }>;
  currentStep: number;
  onNext: () => void;
  onSkip: () => void;
  onPrev: () => void;
}

export default function TutorialModal({
  steps,
  currentStep,
  onNext,
  onSkip,
  onPrev,
}: TutorialModalProps) {
  const step = steps[currentStep];
  const { left = 0, top = 0, width = 0, height = 0 } = step.highlightStyle;

  return (
    <div className='fixed inset-0 z-[1000] flex items-end justify-center pb-24'>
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
              rx={step.highlightStyle.borderRadius || 0}
              ry={step.highlightStyle.borderRadius || 0}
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
      </svg>

      <div
        className='pointer-events-none absolute z-[1001]'
        style={step.highlightStyle}
      />

      <div className='relative z-[1002] flex w-96 flex-col items-center rounded bg-white p-6 shadow-lg'>
        <h3 className='mb-2 font-bold'>{step.title}</h3>
        <div className='mb-4'>{step.content}</div>
        <div className='flex w-full items-center justify-between'>
          {/* 스킵하기 버튼 - 좌측 */}
          <button
            className='btn-skip px-3 py-1 text-sm font-medium text-gray-600 transition hover:text-gray-900'
            onClick={onSkip}
          >
            스킵하기
          </button>

          {/* 현재/총 개수 - 가운데 */}
          <div className='flex select-none items-center gap-1 font-medium text-gray-700'>
            <span>{currentStep + 1}</span>
            <span>/</span>
            <span>{steps.length}</span>
          </div>

          {/* 이전 / 다음 버튼 - 우측 */}
          <div className='flex gap-2'>
            <button
              className={`btn-prev flex h-8 w-8 items-center justify-center rounded bg-blue-500 font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50`}
              onClick={onPrev}
              disabled={currentStep === 0}
              aria-label='이전'
            >
              &lt;
            </button>
            <button
              className={`btn-next flex h-8 w-8 items-center justify-center rounded bg-blue-500 font-bold text-white transition hover:bg-blue-600`}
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
