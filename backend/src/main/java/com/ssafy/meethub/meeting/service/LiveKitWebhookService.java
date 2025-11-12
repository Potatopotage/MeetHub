package com.ssafy.meethub.meeting.service;

import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.meeting.exception.MeetingErrorCode;
import com.ssafy.meethub.meeting.model.RecordingStatus;
import com.ssafy.meethub.meeting.model.RoomInfo;
import com.ssafy.meethub.meeting.model.RoomStatus;
import java.util.concurrent.TimeUnit;
import livekit.LivekitModels.ParticipantInfo;
import livekit.LivekitModels.ParticipantInfo.Kind;
import livekit.LivekitWebhook.WebhookEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class LiveKitWebhookService {

    private static final String ROOM_INFO_PREFIX = "meeting:room:";
    private static final long ROOM_EXPIRATION_HOURS = 24;
    private final RedisTemplate<String, Object> redisObjectTemplate;

    public void handleWebhookEvent(WebhookEvent event) {
        String eventType = event.getEvent();
        switch (eventType) {
            case "room_finished" -> handleRoomFinished(event);
            case "participant_joined" -> handleParticipantJoined(event);
            case "egress_started" -> handleEgressStarted(event);
            case "egress_ended" -> handleEgressEnded(event);
            default -> log.warn("Unhandled webhook event type: {}", eventType);
        }
    }

    private RoomInfo convertToRoomInfo(Object roomData) {
        try {
            return (RoomInfo) roomData;
        } catch (ClassCastException e) {
            log.error("Failed to convert room data to RoomInfo", e);
            throw new BusinessException(MeetingErrorCode.ROOM_NOT_FOUND);
        }
    }

    private RoomInfo getRoomInfo(String roomId) {
        String roomKey = ROOM_INFO_PREFIX + roomId;
        Object roomData = redisObjectTemplate.opsForValue().get(roomKey);

        if (roomData == null) {
            throw new BusinessException(MeetingErrorCode.ROOM_NOT_FOUND);
        }
        return convertToRoomInfo(roomData);
    }

    private void saveRoomInfo(String roomId, RoomInfo roomInfo) {
        String roomKey = ROOM_INFO_PREFIX + roomId;
        redisObjectTemplate.opsForValue().set(roomKey, roomInfo, ROOM_EXPIRATION_HOURS, TimeUnit.HOURS);
    }

    private void deleteRoomInfo(String roomId) {
        String roomKey = ROOM_INFO_PREFIX + roomId;
        redisObjectTemplate.delete(roomKey);
    }

    private void handleRoomFinished(WebhookEvent event) {
        String roomName = event.getRoom().getName();
        deleteRoomInfo(roomName);
        log.info("Room finished - Room: {}", roomName);
    }

    private void handleParticipantJoined(WebhookEvent event) {
        String roomName = event.getRoom().getName();
        ParticipantInfo participant = event.getParticipant();
        String sid = participant.getSid();
        ParticipantInfo.Kind kind = participant.getKind();
        log.info("Participant joined - Room: {}, Identity: {}, SID: {}, Kind: {}",
                roomName, participant.getIdentity(), sid, kind);
        RoomInfo roomInfo = getRoomInfo(roomName);
        if (kind == Kind.AGENT) {
            processAgentJoined(roomName, sid, roomInfo);
        }
        if (kind == Kind.STANDARD) {
            processStandardParticipantJoined(roomName, roomInfo);
        }
    }

    private void processAgentJoined(String roomName, String sid, RoomInfo roomInfo) {
        if (roomInfo != null) {
            roomInfo.setHasAgent(true);
            roomInfo.setAgentSid(sid);
            saveRoomInfo(roomName, roomInfo);
            log.debug("Updated agent status for room {}: hasAgent={}, agentSid={}", roomName, true, sid);
        }
    }

    private void processStandardParticipantJoined(String roomName, RoomInfo roomInfo) {
        if (roomInfo != null && roomInfo.getStatus() == RoomStatus.WAITING) {
            roomInfo.setStatus(RoomStatus.ACTIVE);
            saveRoomInfo(roomName, roomInfo);
            log.debug("Meeting Start -> roomId: {}, Display: {}", roomName, roomInfo.getDisplayName());
        }
    }

    private void handleEgressStarted(WebhookEvent event) {
        String egressId = event.getEgressInfo().getEgressId();
        String roomName = event.getEgressInfo().getRoomName();
        RoomInfo roomInfo = getRoomInfo(roomName);
        if (roomInfo != null) {
            roomInfo.setRecordingStatus(RecordingStatus.ACTIVE);
            saveRoomInfo(roomName, roomInfo);
        }
        log.info("Egress started - ID: {}", egressId);
    }

    private void handleEgressEnded(WebhookEvent event) {
        String egressId = event.getEgressInfo().getEgressId();
        String roomName = event.getEgressInfo().getRoomName();
        RoomInfo roomInfo = getRoomInfo(roomName);
        if (roomInfo != null) {
            roomInfo.setRecordingStatus(RecordingStatus.INACTIVE);
            roomInfo.setSegmentNumber(roomInfo.getSegmentNumber() + 1);
            saveRoomInfo(roomName, roomInfo);
        }
        log.info("Egress ended - ID: {}", egressId);
    }
}
