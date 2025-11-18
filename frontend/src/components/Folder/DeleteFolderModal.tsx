interface DeleteFolderModalProps {
  isOpen: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function DeleteFolderModal({
  isOpen,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteFolderModalProps) {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
      <section className='border-meethub-blue m-6 w-full max-w-md rounded-2xl border bg-white p-8'>
        <div className='text-center'>
          <h3 className='mb-4 text-lg font-bold text-black'>폴더 삭제</h3>
          <p className='mb-6 text-gray-600'>
            정말로 삭제하시겠습니까?
            <br />
            삭제 후에는 복구할 수 없습니다.
          </p>
          <div className='flex space-x-3'>
            <button
              onClick={onClose}
              className='flex-1 rounded-md bg-gray-300 px-6 py-3 font-medium text-black shadow-md transition-colors duration-200 hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-opacity-50'
              disabled={isDeleting}
            >
              취소
            </button>
            <button
              onClick={onConfirm}
              className='flex-1 rounded-md bg-red-500 px-6 py-3 font-medium text-white shadow-md transition-colors duration-200 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-opacity-50 disabled:opacity-70'
              disabled={isDeleting}
            >
              {isDeleting ? '삭제 중...' : '삭제하기'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DeleteFolderModal;

