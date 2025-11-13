package com.ssafy.meethub.meeting.service;

import com.ssafy.meethub.meeting.dto.request.CreateRoomRequest;
import com.ssafy.meethub.meeting.dto.request.JoinRoomRequest;
import com.ssafy.meethub.meeting.dto.request.LeaveRoomRequest;
import com.ssafy.meethub.meeting.dto.request.RecordingRequest;
import com.ssafy.meethub.meeting.dto.response.CreateRoomResponse;
import com.ssafy.meethub.meeting.dto.response.JoinRoomResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
@Slf4j
public class MeetingService {

    private final MeetingManager meetingManager;
    private final MeetingRecorder meetingRecorder;

    public CreateRoomResponse createRoom(Long userId, CreateRoomRequest request) {
        return meetingManager.createRoom(userId, request);
    }

    public JoinRoomResponse joinRoom(Long userId, JoinRoomRequest request) {
        return meetingManager.joinRoom(userId, request);
    }

    public void startRecording(Long userId, RecordingRequest request) {
        meetingRecorder.startRecording(userId, request);
    }

    public void stopRecording(Long userId, RecordingRequest request) {
        meetingRecorder.stopRecording(userId, request);
    }

    public void leaveRoom(Long userId, LeaveRoomRequest request) {
        meetingManager.leaveRoom(userId, request);
    }

    public void deleteRoom(String roomId) {
        meetingManager.deleteRoomInfo(roomId);
    }
}
