import { useState } from 'react';
import { validateEmail } from '../auth/useAuthValidation';
import { shareFolder } from '../../api/FileService';
type Permission = 'VIEWER' | 'EDITOR';

interface ShareFormData {
  email: string;
  permission: Permission;
}

interface ShareErrors {
  email: string;
}

export function useShareFolder(defaults?: Partial<ShareFormData>) {
  const [formData, setFormData] = useState<ShareFormData>({
    email: defaults?.email ?? '',
    permission: defaults?.permission ?? 'VIEWER',
  });

  const [errors, setErrors] = useState<ShareErrors>({
    email: '',
  });

  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState<string>('');

  const handleInputChange = (field: keyof ShareFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }) as ShareFormData);

    if (field === 'email') {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    }
  };

  const isFormValid = (): boolean => {
    return Boolean(formData.email) && !errors.email;
  };

  const resetForm = () => {
    setFormData({ email: '', permission: 'VIEWER' });
    setErrors({ email: '' });
  };

  const share = async (
    folderId: number | string,
    payload?: { email: string; permission: Permission }
  ) => {
    if (!folderId && folderId !== 0) return;
    const idNum = typeof folderId === 'string' ? Number(folderId) : folderId;
    const targetEmail = payload?.email ?? formData.email;
    const targetPermission = payload?.permission ?? formData.permission;

    setIsSharing(true);
    setShareError('');
    try {
      await shareFolder(idNum, targetEmail, targetPermission);
      resetForm();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        '폴더 공유에 실패했습니다.';
      setShareError(msg);
      throw err;
    } finally {
      setIsSharing(false);
    }
  };

  return {
    formData,
    errors,
    handleInputChange,
    isFormValid,
    resetForm,
    share,
    isSharing,
    shareError,
  };
}
