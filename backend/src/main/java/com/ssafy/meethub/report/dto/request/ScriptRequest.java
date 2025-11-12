package com.ssafy.meethub.report.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Schema(description = "발언 스크립트 생성 요청")
public record ScriptRequest(
        @NotBlank(message = "발언자를 입력해주세요")
        String speaker,
        @NotBlank(message = "발언 내용을 입력해주세요")
        String content,
        @NotNull(message = "발언 시작 시간을 입력해주세요")
        Integer startTime,
        @NotNull(message = "발언 종료 시간을 입력해주세요")
        Integer endTime
) {
}
