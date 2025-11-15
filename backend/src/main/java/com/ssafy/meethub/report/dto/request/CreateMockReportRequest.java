package com.ssafy.meethub.report.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "임시 회의록 생성 요청")
public record CreateMockReportRequest(
        @NotBlank(message = "미팅룸 고유 ID를 입력해주세요")
        String roomId,

        @NotBlank(message = "에이전트 고유 ID를 입력해주세요")
        String agentDispatchId
) {
}
