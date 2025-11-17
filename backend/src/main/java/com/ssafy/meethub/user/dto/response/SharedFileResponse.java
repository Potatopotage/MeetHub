package com.ssafy.meethub.user.dto.response;

import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.report.repository.ReportShareRepository.SharedFileProjection;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.media.Schema.RequiredMode;
import java.time.LocalDateTime;
import lombok.Builder;

@Builder
@Schema(description = "공유받은 파일 응답")
public record SharedFileResponse(
        @Schema(description = "파일 고유 ID", requiredMode = RequiredMode.REQUIRED)
        Long id,
        @Schema(description = "상위 폴더 고유 ID", requiredMode = RequiredMode.REQUIRED)
        Long folderId,
        @Schema(description = "파일명", requiredMode = RequiredMode.REQUIRED)
        String name,
        @Schema(description = "접근 권한", requiredMode = RequiredMode.REQUIRED)
        Permission permission,
        @Schema(description = "영상 길이(초)", requiredMode = RequiredMode.REQUIRED)
        Integer duration,
        @Schema(description = "파일 생성일자", requiredMode = RequiredMode.REQUIRED)
        LocalDateTime createdAt
) {
    public static SharedFileResponse from(SharedFileProjection p) {
        return SharedFileResponse.builder()
                .id(p.getId())
                .folderId(p.getFolderId())
                .name(p.getName())
                .permission(Permission.valueOf(p.getPermission()))
                .duration(p.getDuration())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
