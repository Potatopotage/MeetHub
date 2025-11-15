package com.ssafy.meethub.report.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.media.Schema.RequiredMode;
import lombok.Builder;

@Builder
@Schema(description = "임시 회의록 생성 응답")
public record CreateMockReportResponse(
        @Schema(description = "생성된 회의록 고유 ID", requiredMode = RequiredMode.REQUIRED)
        Long reportId
) {
}
