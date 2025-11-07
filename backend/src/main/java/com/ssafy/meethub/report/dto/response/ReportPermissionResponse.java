package com.ssafy.meethub.report.dto.response;

import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.report.repository.ReportShareRepository.ReportPermissionProjection;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.media.Schema.RequiredMode;
import lombok.Builder;

@Builder
@Schema(description = "회의록 권한 목록 조회 응답")
public record ReportPermissionResponse(
        @Schema(description = "회의록 권한 고유 ID (폴더 상속 시 null)")
        Long id,
        @Schema(description = "사용자 고유 ID", requiredMode = RequiredMode.REQUIRED)
        Long userId,
        @Schema(description = "사용자 이메일", requiredMode = RequiredMode.REQUIRED)
        String email,
        @Schema(description = "사용자 이름", requiredMode = RequiredMode.REQUIRED)
        String name,
        @Schema(description = "회의록 권한", requiredMode = RequiredMode.REQUIRED)
        Permission permission,
        @Schema(description = "직접 공유 여부", requiredMode = RequiredMode.REQUIRED)
        boolean isDirect
) {
    public static ReportPermissionResponse from(ReportPermissionProjection projection) {
        return ReportPermissionResponse.builder()
                .id(projection.getId())
                .userId(projection.getUserId())
                .email(projection.getEmail())
                .name(projection.getName())
                .permission(Permission.valueOf(projection.getPermission()))
                .isDirect(projection.getIsDirect() == 1)
                .build();
    }
}
