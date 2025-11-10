import { useCallback, useState } from 'react';
import type {
  FolderPermission,
  FolderPermissionLevel,
} from '../../types/Folder';
import {
  getFolderPermissions,
  removeFolderPermission,
  updateFolderPermission,
} from '../../api/FileService';

export function useFolderPermissions() {
  const [permissions, setPermissions] = useState<FolderPermission[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);

  const fetch = useCallback(async (folderId: number | string) => {
    if (folderId === null || folderId === undefined) return;
    const idNum = typeof folderId === 'string' ? Number(folderId) : folderId;
    setIsLoading(true);
    setError('');
    try {
      const res = await getFolderPermissions(idNum);
      const list = Array.isArray(res.content) ? res.content : [];
      setPermissions(
        list.map((p) => ({
          ...p,
          permission: p.permission as any as FolderPermissionLevel,
        }))
      );
    } catch (e: any) {
      if (e?.response?.status === 404) {
        setPermissions([]);
        setError('');
      } else {
        const msg =
          e?.response?.data?.message ||
          e?.message ||
          '폴더 권한 목록을 불러오지 못했습니다.';
        setError(msg);
        setPermissions([]);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const update = async (
    folderId: number | string,
    userEmail: string,
    level: FolderPermissionLevel
  ) => {
    const idNum = typeof folderId === 'string' ? Number(folderId) : folderId;
    const targetUserId =
      permissions.find((p) => p.email === userEmail)?.userId ?? null;
    setUpdatingUserId(targetUserId);
    try {
      await updateFolderPermission(idNum, userEmail, level);
      setPermissions((prev) =>
        prev.map((p) =>
          p.email === userEmail ? { ...p, permission: level } : p
        )
      );
    } catch (e: any) {
      const message: string = e?.response?.data?.message || e?.message || '';
      const isDuplicate =
        e?.response?.data?.code === 'DUPLICATE_PERMISSION' ||
        /중복|duplicate/i.test(message ?? '');
      if (isDuplicate && targetUserId !== null) {
        // 직접 권한을 제거하여 상위 폴더의 상속 권한만 남기기
        await removeFolderPermission(idNum, targetUserId);
        // 최신 상태 재조회
        await fetch(idNum);
        // 재조회 후, 동일 사용자에 대한 상위(상속) 권한이 없다면
        // 이제 중복 조건이 사라졌으므로 요청한 level로 다시 부여를 시도
        const hasInherited = permissions.some(
          (p) => p.email === userEmail && !p.isDirect
        );
        if (!hasInherited) {
          await updateFolderPermission(idNum, userEmail, level);
          await fetch(idNum);
        }
        return;
      }
      throw e;
    } finally {
      setUpdatingUserId(null);
    }
  };

  const remove = async (folderId: number | string, userId: number) => {
    const idNum = typeof folderId === 'string' ? Number(folderId) : folderId;
    setDeletingUserId(userId);
    try {
      await removeFolderPermission(idNum, userId);
      setPermissions((prev) => prev.filter((p) => p.userId !== userId));
    } finally {
      setDeletingUserId(null);
    }
  };

  return {
    permissions,
    isLoading,
    error,
    fetch,
    update,
    remove,
    updatingUserId,
    deletingUserId,
  };
}
