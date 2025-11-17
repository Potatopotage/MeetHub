import Input from '../common/Input';
import CloseButton from '../common/CloseButton';
import type { CreateFolderModalProps } from '../../types/Folder';

function CreateFolderModal({
  isOpen,
  newFolderName,
  isCreating,
  onClose,
  onNameChange,
  onSubmit,
}: CreateFolderModalProps) {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
      <div className='relative w-96 rounded-lg bg-white p-6 shadow-lg'>
        <CloseButton
          onClick={onClose}
          className='absolute right-6 top-6'
          color='rgb(156, 163, 175)'
          sizePx={24}
        />
        <h3 className='mb-4 text-lg font-semibold'>폴더 생성</h3>

        <div className='mb-4'>
          <Input
            id='folderName'
            label='폴더 이름'
            type='text'
            value={newFolderName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder='새 폴더 이름'
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSubmit();
              }
            }}
            autoFocus
          />
        </div>

        <div className='flex justify-end gap-2'>
          <button
            onClick={onClose}
            className='rounded bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300'
            disabled={isCreating}
          >
            취소
          </button>
          <button
            onClick={onSubmit}
            disabled={isCreating}
            className='rounded bg-primary-color px-4 py-2 text-sm text-white hover:bg-primary-color-hover disabled:opacity-50'
          >
            {isCreating ? '생성 중...' : '생성'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateFolderModal;
