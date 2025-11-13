package com.ssafy.meethub.meeting.controller;

import com.ssafy.meethub.common.response.ApiResponse;
import com.ssafy.meethub.common.security.CustomUserDetails;
import com.ssafy.meethub.meeting.dto.request.CreateRoomRequest;
import com.ssafy.meethub.meeting.dto.request.JoinRoomRequest;
import com.ssafy.meethub.meeting.dto.request.LeaveRoomRequest;
import com.ssafy.meethub.meeting.dto.request.RecordingRequest;
import com.ssafy.meethub.meeting.dto.response.CreateRoomResponse;
import com.ssafy.meethub.meeting.dto.response.JoinRoomResponse;
import com.ssafy.meethub.meeting.service.MeetingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/meetings")
@RequiredArgsConstructor
@Slf4j
public class MeetingController implements MeetingApi {

    private final MeetingService meetingService;

    @Override
    @PostMapping
    public ResponseEntity<ApiResponse<CreateRoomResponse>> createRoom(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateRoomRequest request
    ) {
        CreateRoomResponse response = meetingService.createRoom(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success("방이 생성되었습니다.", response));
    }

    @Override
    @PostMapping("/join")
    public ResponseEntity<ApiResponse<JoinRoomResponse>> joinRoom(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody JoinRoomRequest request
    ) {
        JoinRoomResponse response = meetingService.joinRoom(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success("방에 입장되었습니다.", response));
    }

    @PostMapping("/recording/start")
    public ResponseEntity<ApiResponse<Void>> startRecording(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody RecordingRequest request
    ) {
        meetingService.startRecording(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success("녹화가 시작되었습니다."));
    }

    @PostMapping("/recording/stop")
    public ResponseEntity<ApiResponse<Void>> stopRecording(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody RecordingRequest request
    ) {
        meetingService.stopRecording(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success("녹화가 중지되었습니다."));
    }

    @Override
    @PostMapping("/leave")
    public ResponseEntity<ApiResponse<Void>> leaveRoom(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody LeaveRoomRequest request
    ) {
        meetingService.leaveRoom(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success("방에서 나갔습니다."));
    }
}
