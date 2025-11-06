package com.ssafy.meethub.user.service;

import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.user.repository.FolderRepository;
import com.ssafy.meethub.user.repository.FolderShareRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class FolderPermissionService {
    private final FolderRepository folderRepository;
    private final FolderShareRepository folderShareRepository;

    public Permission getPermission(Long folderId, Long userId) {
        if (isOwner(folderId, userId)) {
            return Permission.EDITOR;
        }

        if (folderShareRepository.countCanEdit(folderId, userId) > 0) {
            return Permission.EDITOR;
        }

        if (folderShareRepository.countCanAccess(folderId, userId) > 0) {
            return Permission.VIEWER;
        }

        return null;
    }

    private boolean isOwner(Long folderId, Long userId) {
        return folderRepository.existsByIdAndUserIdAndIsDeletedFalse(folderId, userId);
    }
}
