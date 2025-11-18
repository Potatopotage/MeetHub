import { useState } from 'react';

import { sendVerificationCode, verifyEmailCode } from '../../api/authService';
import { useToast } from '../common/useToast';

interface UseEmailVerificationReturn {
  handleSendVerificationCode: (email: string) => Promise<void>;
  handleVerifyCode: (email: string, code: string) => Promise<void>;
  isSending: boolean;
  isVerifying: boolean;
  isVerified: boolean;
  resetVerification: () => void;
}

export const useEmailVerification = (): UseEmailVerificationReturn => {
  const { showSuccess, showError } = useToast();

  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  // 인증번호 전송
  const handleSendVerificationCode = async (email: string): Promise<void> => {
    if (!email) {
      showError('이메일을 입력해주세요.');
      return;
    }

    setIsSending(true);
    try {
      const response = await sendVerificationCode(email);

      if (response.success) {
        showSuccess('인증 코드가 발송되었습니다. 30분 안에 인증해주세요.');
      }
    } catch (err) {
      const msg = (err as any)?.response?.data?.message;
      showError(
        msg || '인증 코드 발송 중 오류가 발생했습니다. 다시 시도해주세요.'
      );
    } finally {
      setIsSending(false);
    }
  };

  // 인증번호 확인
  const handleVerifyCode = async (
    email: string,
    code: string
  ): Promise<void> => {
    if (!email) {
      showError('이메일을 입력해주세요.');
      return;
    }

    if (!code || code.length !== 6) {
      showError('인증 코드는 6자리 숫자여야 합니다.');
      return;
    }

    setIsVerifying(true);
    try {
      const response = await verifyEmailCode(email, code);

      if (response.success) {
        setIsVerified(true);
      }
    } catch (err) {
      const msg = (err as any)?.response?.data?.message;
      showError(
        msg || '인증 코드 확인 중 오류가 발생했습니다. 다시 시도해주세요.'
      );
      setIsVerified(false);
    } finally {
      setIsVerifying(false);
    }
  };

  // 인증 상태 초기화
  const resetVerification = (): void => {
    setIsVerified(false);
    setIsSending(false);
    setIsVerifying(false);
  };

  return {
    handleSendVerificationCode,
    handleVerifyCode,
    isSending,
    isVerifying,
    isVerified,
    resetVerification,
  };
};
