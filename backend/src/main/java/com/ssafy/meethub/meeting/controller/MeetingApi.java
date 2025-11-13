package com.ssafy.meethub.meeting.controller;

import com.ssafy.meethub.common.response.ApiResponse;
import com.ssafy.meethub.common.security.CustomUserDetails;
import com.ssafy.meethub.meeting.dto.request.CreateRoomRequest;
import com.ssafy.meethub.meeting.dto.request.JoinRoomRequest;
import com.ssafy.meethub.meeting.dto.request.LeaveRoomRequest;
import com.ssafy.meethub.meeting.dto.request.RecordingRequest;
import com.ssafy.meethub.meeting.dto.response.CreateRoomResponse;
import com.ssafy.meethub.meeting.dto.response.JoinRoomResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@Tag(name = "Meeting", description = "회의실 API")
public interface MeetingApi {

    @Operation(
            summary = "방 생성",
            description = "새로운 회의실을 생성하고 호스트 토큰을 반환합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "방 생성 성공"
            )
    })
    @PostMapping
    ResponseEntity<ApiResponse<CreateRoomResponse>> createRoom(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateRoomRequest request
    );

    @Operation(
            summary = "방 입장",
            description = "기존 회의실에 입장하여 참가자 토큰을 받습니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "방 입장 성공"
            )
    })
    @PostMapping("/join")
    ResponseEntity<ApiResponse<JoinRoomResponse>> joinRoom(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody JoinRoomRequest request
    );

    @Operation(
            summary = "녹화 시작",
            description = "호스트가 회의 녹화를 시작합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "녹화 시작 성공"
            )
    })
    @PostMapping("/recording/start")
    ResponseEntity<ApiResponse<Void>> startRecording(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody RecordingRequest request
    );

    @Operation(
            summary = "녹화 중지",
            description = "호스트가 회의 녹화를 중지합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "녹화 중지 성공"
            )
    })
    @PostMapping("/recording/stop")
    ResponseEntity<ApiResponse<Void>> stopRecording(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody RecordingRequest request
    );

    @Operation(
            summary = "방 나가기",
            description = "참가자가 회의실에서 나갑니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "방 나가기 성공"
            )
    })
    @PostMapping("/leave")
    ResponseEntity<ApiResponse<Void>> leaveRoom(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody LeaveRoomRequest request
    );
}
