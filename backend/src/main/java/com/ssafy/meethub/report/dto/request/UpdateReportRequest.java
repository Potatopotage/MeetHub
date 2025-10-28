package com.ssafy.meethub.report.dto.request;

import com.ssafy.meethub.report.vo.Summary;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record UpdateReportRequest(
        @Valid
        @NotNull(message = "할일 내용을 입력해주세요.")
        Summary summary
) {
}
