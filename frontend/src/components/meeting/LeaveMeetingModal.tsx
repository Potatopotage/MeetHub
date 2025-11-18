interface LeaveMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function LeaveMeetingModal({
  isOpen,
  onClose,
  onConfirm,
}: LeaveMeetingModalProps) {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
      <section className='m-6 w-full max-w-lg overflow-hidden rounded-2xl bg-base-card p-8 shadow-2xl shadow-[0_35px_60px_rgba(30,106,245,0.35)]'>
        <header className='mb-6 text-center'>
          <h1 className='font-montserrat text-3xl font-bold tracking-tight text-primary-color'>
            MeetHub
          </h1>
        </header>
        <div className='space-y-6'>
          <div className='rounded-2xl p-6 text-center text-text-main'>
            <p className='text-base font-semibold'>
              정말 회의를 나가시겠습니까?
            </p>
            <p className='mt-2 text-sm'>
              회의를 나가면 다시 입장하기 전까지 참여할 수 없습니다.
            </p>
          </div>
          <div className='flex space-x-3'>
            <button
              onClick={onClose}
              className='text-primary-colortransition-colors flex-1 rounded-md bg-base-surface px-6 py-3 font-medium duration-200 hover:bg-base-background focus:outline-none focus:ring-2 focus:ring-primary-color/40'
            >
              취소          
            </button>
            <button
              onClick={onConfirm}
              className='hover:bg-system-danger-hover flex-1 rounded-md bg-system-danger px-6 py-3 font-medium text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-system-danger/40'
            >
              네        
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LeaveMeetingModal;
