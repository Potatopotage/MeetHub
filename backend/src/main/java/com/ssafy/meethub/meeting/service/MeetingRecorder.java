package com.ssafy.meethub.meeting.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.meeting.config.LiveKitConfig;
import com.ssafy.meethub.meeting.dto.request.RecordingRequest;
import com.ssafy.meethub.meeting.exception.MeetingErrorCode;
import com.ssafy.meethub.meeting.model.RecordingStatus;
import com.ssafy.meethub.meeting.model.RoomInfo;
import com.ssafy.meethub.meeting.model.RoomStatus;
import java.util.Collections;
import java.util.Map;
import livekit.LivekitModels.DataPacket;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;
import retrofit2.Response;

@Component
@RequiredArgsConstructor
@Slf4j
public class MeetingRecorder {

    private static final String ROOM_INFO_PREFIX = "meeting:room:";
    private final LiveKitConfig liveKitConfig;
    private final RedisTemplate<String, Object> redisObjectTemplate;
    private final ObjectMapper objectMapper;

    public void startRecording(Long userId, RecordingRequest request) {
        RoomInfo roomInfo = getRoomInfo(request.roomId());
        validateHost(userId, roomInfo);
        validateRoomStatus(roomInfo);
        sendRecordingStartCommand(request.roomId(), roomInfo.getSegmentNumber(), roomInfo.getAgentSid());
    }

    public void stopRecording(Long userId, RecordingRequest request) {
        RoomInfo roomInfo = getRoomInfo(request.roomId());
        validateHost(userId, roomInfo);
        sendRecordingStopCommand(request.roomId(), roomInfo.getAgentSid());
    }

    private RoomInfo getRoomInfo(String roomId) {
        Object roomData = redisObjectTemplate.opsForValue().get(ROOM_INFO_PREFIX + roomId);
        if (roomData == null) {
            throw new BusinessException(MeetingErrorCode.ROOM_NOT_FOUND);
        }
        return convertToRoomInfo(roomData);
    }

    private RoomInfo convertToRoomInfo(Object roomData) {
        if (!(roomData instanceof RoomInfo)) {
            log.error("Failed to convert room data to RoomInfo");
            throw new BusinessException(MeetingErrorCode.ROOM_NOT_FOUND);
        }
        return (RoomInfo) roomData;
    }

    private void validateHost(Long userId, RoomInfo roomInfo) {
        if (!roomInfo.getHostId().equals(userId)) {
            throw new BusinessException(MeetingErrorCode.NOT_ROOM_HOST);
        }
    }

    private void validateRoomStatus(RoomInfo roomInfo) {
        if (roomInfo.getRecordingStatus() == RecordingStatus.ACTIVE) {
            throw new BusinessException(MeetingErrorCode.ALREADY_RECORDING);
        }
        if (roomInfo.getStatus() != RoomStatus.ACTIVE) {
            throw new BusinessException(MeetingErrorCode.INVALID_ROOM_STATUS);
        }
    }

    private void sendRecordingStartCommand(String roomId, Integer segmentNumber, String agentSid) {
        try {
            Map<String, String> command = createStartRecordingCommand(segmentNumber);
            sendDataPacket(roomId, command, agentSid);
            log.info("✅ Recording start command sent - Segment_Number:{}, AgentSid: {}", segmentNumber, agentSid);
        } catch (Exception e) {
            log.error("Error sending start_recording command", e);
        }
    }

    private void sendRecordingStopCommand(String roomId, String agentSid) {
        try {
            Map<String, Object> command = createStopRecordingCommand();
            sendDataPacket(roomId, command, agentSid);
            log.info("✅ Recording stop command sent");
        } catch (Exception e) {
            log.error("Error sending stop recording command", e);
        }
    }

    private void sendDataPacket(String roomId, Object command, String agentSid) throws Exception {
        String commandJson = objectMapper.writeValueAsString(command);
        Response<Void> response = liveKitConfig.roomServiceClient()
                .sendData(roomId, commandJson.getBytes(), DataPacket.Kind.RELIABLE,
                        Collections.singletonList(agentSid)).execute();
        if (!response.isSuccessful()) {
            log.error("Failed to send data packet command");
        }
    }

    private Map<String, String> createStartRecordingCommand(Integer segmentNumber) {
        return Map.of("command", "start_recording", "segment_number", segmentNumber.toString());
    }

    private Map<String, Object> createStopRecordingCommand() {
        return Map.of("command", "stop_recording");
    }
}
