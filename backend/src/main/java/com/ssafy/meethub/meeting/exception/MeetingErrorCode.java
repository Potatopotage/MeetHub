package com.ssafy.meethub.meeting.exception;

import com.ssafy.meethub.common.exception.ErrorCode;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum MeetingErrorCode implements ErrorCode {

    TOKEN_GENERATION_FAILED("M001", "토큰 생성에 실패했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_ROOM_NAME("M002", "올바르지 않은 회의실 이름입니다.", HttpStatus.BAD_REQUEST),
    WEBHOOK_VERIFICATION_FAILED("M003", "Webhook 검증에 실패했습니다.", HttpStatus.UNAUTHORIZED),
    ROOM_NOT_FOUND("M004", "존재하지 않는 방입니다.", HttpStatus.NOT_FOUND),
    INVALID_PASSWORD("M005", "비밀번호가 일치하지 않습니다.", HttpStatus.UNAUTHORIZED),
    USER_ALREADY_HAS_ACTIVE_ROOM("M006", "이미 진행중인 회의가 있습니다.", HttpStatus.CONFLICT),
    PYTHON_SERVER_ERROR("M007", "Python 서버 통신에 실패했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    ROOM_CREATION_FAILED("M008", "방 생성에 실패했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    ROOM_CREATION_TOO_FREQUENT("M009", "잠시 후 다시 시도해주세요.", HttpStatus.TOO_MANY_REQUESTS),
    WEBHOOK_PROCESSING_FAILED("M010", "Webhook 처리에 실패했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    NOT_ROOM_HOST("M011", "방 호스트만 녹화를 제어할 수 있습니다.", HttpStatus.FORBIDDEN),
    ALREADY_RECORDING("M012", "이미 녹화 중입니다.", HttpStatus.CONFLICT),
    INVALID_ROOM_STATUS("M013", "녹화할 수 없는 방 상태입니다.", HttpStatus.BAD_REQUEST),
    COMMAND_SEND_FAILED("M014", "녹화 명령 전송에 실패했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    RECORDING_START_FAILED("M015", "녹화 시작에 실패했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    RECORDING_STOP_FAILED("M016", "녹화 중지에 실패했습니다.", HttpStatus.INTERNAL_SERVER_ERROR),
    RECORDING_NOT_FOUND("M017", "녹화 정보를 찾을 수 없습니다.", HttpStatus.NOT_FOUND),
    ROOM_DELETION_FAILED("M018", "Livekit 방 삭제에 실패했습니다", HttpStatus.INTERNAL_SERVER_ERROR);

    private final String code;
    private final String message;
    private final HttpStatus httpStatus;
}
