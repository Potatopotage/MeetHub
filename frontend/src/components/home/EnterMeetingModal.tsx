import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMeetingStore } from '../../store/useMeetingStore';
import { useEnterMeeting } from '../../hooks/meeting/useEnterMeeting';
import Input from '../common/Input';
import Button from '../common/Button';
import CloseButton from '../common/CloseButton';

interface EnterMeetingModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSubmit: () => void;
  readonly isSubmitting?: boolean;
}

const EnterMeetingModal = ({
  isOpen,
  onClose,
  // onSubmit,
  isSubmitting = false,
}: EnterMeetingModalProps) => {
  const {
    formData,
    handleEnterMeeting,
    handleEnterMeetingChange,
    isFormValid,
  } = useEnterMeeting();

  const navigate = useNavigate();
  const setConnection = useMeetingStore((s) => s.setConnection);

  // 모달이 닫힐 때 필드 초기화
  useEffect(() => {
    if (!isOpen) {
      handleEnterMeetingChange('roomId', '');
      handleEnterMeetingChange('password', '');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOverlayClick: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleConfirm = async () => {
    if (!formData.roomId.trim()) return;

    const result = await handleEnterMeeting();
    if (result) {
      setConnection({
        roomId: result.roomId,
        displayName: result.displayName,
        hostId: result.hostId,
        serverUrl: result.serverUrl,
        token: result.token,
        createdAt: result.createdAt,
      });
      navigate(`/meeting?roomId=${result.roomId}`);
    }
  };

  return (
    <div
      className='fixed inset-0 z-50 grid place-items-center bg-black/50 px-4'
      onClick={handleOverlayClick}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <section className='border-meethub-blue relative w-full max-w-xl rounded-2xl border bg-white p-8 shadow-xl'>
        <CloseButton
          onClick={onClose}
          className='absolute right-8 top-8'
          color='rgb(156, 163, 175)'
          sizePx={24}
        />
        <header className='mb-6 text-center'>
          <h2 className='text-meethub-blue text-2xl font-extrabold tracking-tight'>
            회의 입장
          </h2>
        </header>

        <div className='space-y-5 p-1'>
          <Input
            label='회의 ID'
            placeholder='회의 ID를 입력해주세요'
            value={formData.roomId}
            onChange={(e) => {
              handleEnterMeetingChange('roomId', e.target.value);
            }}
            required
            // error={nameError}
          />

          <Input
            label='비밀번호 (선택)'
            placeholder='비밀번호를 입력해주세요 (선택)'
            type='password'
            value={formData.password}
            onChange={(e) => {
              handleEnterMeetingChange('password', e.target.value);
            }}
          />

          <div className='space-y-3 pt-2'>
            <Button
              onClick={handleConfirm}
              disabled={!isFormValid() || isSubmitting}
            >
              입장하기
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EnterMeetingModal;
