package com.ssafy.meethub.user.dto.response;

import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.user.repository.FolderShareRepository.FolderPermissionProjection;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.media.Schema.RequiredMode;
import lombok.Builder;

@Builder
@Schema(description = "폴더 권한 조회 응답")
public record FolderPermissionResponse(
        @Schema(description = "사용자 고유 ID", requiredMode = RequiredMode.REQUIRED)
        Long userId,
        @Schema(description = "사용자 이메일", requiredMode = RequiredMode.REQUIRED)
        String email,
        @Schema(description = "사용자 이름", requiredMode = RequiredMode.REQUIRED)
        String name,
        @Schema(description = "폴더 접근 권한", requiredMode = RequiredMode.REQUIRED)
        Permission permission,
        @Schema(
                description = "직접 공유받은 폴더인지 여부 (true: 직접 공유받은 폴더, false: 상위 폴더로부터 상속받은 권한)",
                requiredMode = RequiredMode.REQUIRED
        )
        Boolean isDirect
) {
    public static FolderPermissionResponse from(FolderPermissionProjection projection) {
        return FolderPermissionResponse.builder()
                .userId(projection.getUserId())
                .email(projection.getEmail())
                .name(projection.getName())
                .permission(Permission.valueOf(projection.getPermission()))
                .isDirect(projection.getIsDirect() == 1)
                .build();
    }
}
