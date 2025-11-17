package com.ssafy.meethub.auth.exception;

import com.ssafy.meethub.common.exception.ErrorCode;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum AuthErrorCode implements ErrorCode {

    INVALID_TOKEN("A001", "유효하지 않은 토큰입니다.", HttpStatus.UNAUTHORIZED),
    EXPIRED_TOKEN("A002", "만료된 토큰입니다.", HttpStatus.UNAUTHORIZED),
    INVALID_CREDENTIALS("A003", "이메일 또는 비밀번호가 일치하지 않습니다.", HttpStatus.UNAUTHORIZED),
    REFRESH_TOKEN_NOT_FOUND("A004", "리프레시 토큰을 찾을 수 없습니다.", HttpStatus.UNAUTHORIZED),
    INVALID_VERIFICATION_CODE("A101", "인증 코드가 올바르지 않습니다.", HttpStatus.BAD_REQUEST),
    EMAIL_SEND_FAILED("A102", "이메일 발송에 실패했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    EMAIL_NOT_VERIFIED("A103", "인증되지 않은 이메일입니다.", HttpStatus.BAD_REQUEST);

    private final String code;
    private final String message;
    private final HttpStatus httpStatus;
}
