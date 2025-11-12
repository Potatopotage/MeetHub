package com.ssafy.meethub.meeting.dto.request;

import jakarta.validation.constraints.NotBlank;

public record RecordingRequest(
        @NotBlank(message = "방 ID는 필수입니다.")
        String roomId
) {
}
