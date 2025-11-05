package com.ssafy.meethub.report.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

@Schema(description = "댓글 해결여부 수정 요청")
public record CommentSolveRequest(
        @NotNull(message = "해결여부를 입력해주세요")
        Boolean isSolved
) {
}
