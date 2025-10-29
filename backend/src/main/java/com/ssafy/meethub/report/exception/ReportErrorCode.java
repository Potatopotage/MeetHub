package com.ssafy.meethub.report.exception;

import com.ssafy.meethub.common.exception.ErrorCode;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ReportErrorCode implements ErrorCode {

    REPORT_NOT_FOUND("R001", "회의록을 찾을 수 없습니다.", HttpStatus.NOT_FOUND),
    SCRIPT_NOT_FOUND("R101", "스크립트를 찾을 수 없습니다.", HttpStatus.NOT_FOUND),
    COMMENT_NOT_FOUND("R201", "댓글을 찾을 수 없습니다.", HttpStatus.NOT_FOUND),
    NOT_COMMENT_OWNER("R202", "댓글의 작성자가 아닙니다.", HttpStatus.FORBIDDEN);

    private final String code;
    private final String message;
    private final HttpStatus httpStatus;
}
