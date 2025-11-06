package com.ssafy.meethub.user.dto.response;

import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.user.repository.FolderShareRepository.SharedFolderProjection;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.media.Schema.RequiredMode;
import java.time.LocalDateTime;
import lombok.Builder;

@Builder
@Schema(description = "공유받은 폴더 정보 응답")
public record SharedFolderResponse(
        @Schema(description = "폴더 고유 ID", requiredMode = RequiredMode.REQUIRED)
        Long id,
        @Schema(description = "상위 폴더 고유 ID", requiredMode = RequiredMode.REQUIRED)
        Long parentId,
        @Schema(description = "폴더명", requiredMode = RequiredMode.REQUIRED)
        String name,
        @Schema(description = "접근 권한", requiredMode = RequiredMode.REQUIRED)
        Permission permission,
        @Schema(description = "폴더 생성일자", requiredMode = RequiredMode.REQUIRED)
        LocalDateTime createdAt
) {
    public static SharedFolderResponse from(SharedFolderProjection p) {
        return SharedFolderResponse.builder()
                .id(p.getId())
                .parentId(p.getParentId())
                .name(p.getName())
                .permission(Permission.valueOf(p.getPermission()))
                .createdAt(p.getCreatedAt())
                .build();
    }
}
