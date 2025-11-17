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
          <p className='mt-2 text-sm text-gray-500'>
            회의를 나가기 전 확인해주세요.
          </p>
        </header>
        <div className='space-y-6'>
          <div className='rounded-2xl bg-base-surface p-6 text-center text-text-main'>
            <p className='text-base font-semibold'>정말 회의를 나가시겠습니까?</p>
            <p className='mt-2 text-sm text-gray-500'>
              회의를 나가면 다시 입장하기 전까지 참여할 수 없습니다.
            </p>
          </div>
          <div className='space-y-3'>
            <button
              onClick={onConfirm}
              className='w-full rounded-md bg-system-danger px-6 py-3 font-medium text-white shadow-md transition-colors duration-200 hover:bg-system-danger-hover focus:outline-none focus:ring-2 focus:ring-system-danger/40'
            >
              네
            </button>
            <button
              onClick={onClose}
              className='w-full rounded-md bg-base-surface px-6 py-3 font-medium text-primary-color shadow-inner transition-colors duration-200 hover:bg-base-background focus:outline-none focus:ring-2 focus:ring-primary-color/40'
            >
              취소
            </button>
            <p className='text-center text-xs text-gray-400'>
              회의를 계속하시려면 취소를 눌러주세요.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LeaveMeetingModal;

