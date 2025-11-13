package com.ssafy.meethub.meeting.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "방 나가기 요청")
public record LeaveRoomRequest(
        @Schema(description = "방 고유 아이디", example = "room123")
        @NotBlank(message = "방 ID는 필수입니다.")
        String roomId
) {
}
