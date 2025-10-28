package com.ssafy.meethub.user.exception;

import com.ssafy.meethub.common.exception.ErrorCode;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum UserErrorCode implements ErrorCode {
    DUPLICATE_EMAIL("U001", "중복된 이메일입니다.", HttpStatus.BAD_REQUEST),
    INVALID_PASSWORD("U002", "비밀번호가 일치하지 않습니다.", HttpStatus.UNAUTHORIZED),
    NOT_FOUND_USER("U003", "존재하지 않는 사용자입니다.", HttpStatus.NOT_FOUND),
    FOLDER_NOT_FOUND("U100", "폴더를 찾을 수 없습니다.", HttpStatus.NOT_FOUND);

    private final String code;
    private final String message;
    private final HttpStatus httpStatus;
}
