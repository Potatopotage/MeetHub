package com.ssafy.meethub.meeting.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.meeting.dto.request.CreateRoomRequest;
import com.ssafy.meethub.meeting.dto.request.JoinRoomRequest;
import com.ssafy.meethub.meeting.dto.request.LeaveRoomRequest;
import com.ssafy.meethub.meeting.dto.response.CreateRoomResponse;
import com.ssafy.meethub.meeting.dto.response.JoinRoomResponse;
import com.ssafy.meethub.meeting.exception.MeetingErrorCode;
import com.ssafy.meethub.meeting.model.RecordingStatus;
import com.ssafy.meethub.meeting.model.RoomInfo;
import com.ssafy.meethub.meeting.model.RoomStatus;
import com.ssafy.meethub.user.entity.User;
import com.ssafy.meethub.user.exception.UserErrorCode;
import com.ssafy.meethub.user.repository.UserRepository;
import io.livekit.server.AccessToken;
import io.livekit.server.AgentDispatchServiceClient;
import io.livekit.server.RoomServiceClient;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import livekit.LivekitAgentDispatch.AgentDispatch;
import livekit.LivekitModels.Room;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;
import retrofit2.Response;

@Component
@RequiredArgsConstructor
@Slf4j
public class MeetingManager {

    public static final String ROOM_INFO_PREFIX = "meeting:room:";
    public static final String USER_ACTIVE_ROOM_PREFIX = "meeting:user:";
    private static final long ROOM_EXPIRATION_HOURS = 24;
    private static final long ROOM_CREATION_COOLDOWN_SECONDS = 5;

    private final UserRepository userRepository;
    private final RoomServiceClient roomServiceClient;
    private final AgentDispatchServiceClient agentDispatchServiceClient;
    private final RedisTemplate<String, Object> redisObjectTemplate;
    private final ObjectMapper objectMapper;
    private final MeetingTokenGenerator tokenGenerator;

    @Value("${agent.name}")
    private String agentName;

    public CreateRoomResponse createRoom(Long userId, CreateRoomRequest request) {
        User host = getUserById(userId);
        checkCooldown(userId);
        String roomId = generateUniqueRoomId();
        createLiveKitRoom(roomId);
        RoomInfo roomInfo = buildRoomInfo(roomId, request, host);
        saveRoomInfo(roomId, roomInfo);
        setCooldown(userId);
        dispatchAgentToRoom(roomId, roomInfo.getVideoPath(), host.getId());
        AccessToken hostToken = tokenGenerator.createHostToken(roomId, host);
        log.info("Room created - ID: {}, Display: '{}', Host: {}",
                roomId, request.displayName(), host.getName());
        return tokenGenerator.CreateTokenResponse(roomId, request.displayName(), host.getId(), hostToken);
    }

    public JoinRoomResponse joinRoom(Long userId, JoinRoomRequest request) {
        User user = getUserById(userId);
        RoomInfo roomInfo = getRoomInfo(request.roomId());
        validatePassword(roomInfo, request.password());
        if (Objects.equals(userId, roomInfo.getHostId())) {
            AccessToken hostToken = tokenGenerator.createHostToken(request.roomId(), user);
            return tokenGenerator.JoinTokenResponse(request.roomId(), roomInfo.getDisplayName(),
                    roomInfo.getHostId(), hostToken);
        }
        AccessToken participantToken = tokenGenerator.createParticipantToken(request.roomId(), user);
        return tokenGenerator.JoinTokenResponse(request.roomId(), roomInfo.getDisplayName(),
                roomInfo.getHostId(), participantToken);
    }

    public void leaveRoom(Long userId, LeaveRoomRequest request) {
        RoomInfo roomInfo = getRoomInfo(request.roomId());
        if (Objects.equals(roomInfo.getHostId(), userId)) {
            deleteLiveKitRoom(request.roomId());
            deleteRoomInfo(request.roomId());
        }
        log.info("User {} left room {}", userId, request.roomId());
    }

    public void deleteRoomInfo(String roomId) {
        redisObjectTemplate.delete(ROOM_INFO_PREFIX + roomId);
    }

    private void deleteLiveKitRoom(String roomId) {
        try {
            Response<Void> response = roomServiceClient.deleteRoom(roomId).execute();
            if (!response.isSuccessful()) {
                String errorBody = response.errorBody() != null ? response.errorBody().string() : "no body";
                log.error("Failed to delete LiveKit room: HTTP {} - {}", response.code(), errorBody);
                throw new BusinessException(MeetingErrorCode.ROOM_DELETION_FAILED);
            }
            log.info("LiveKit room deleted successfully: {}", roomId);
        } catch (Exception e) {
            log.error("Error deleting LiveKit room: {}", roomId, e);
            throw new BusinessException(MeetingErrorCode.ROOM_DELETION_FAILED);
        }
    }

    private User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(UserErrorCode.NOT_FOUND_USER));
    }

    private void checkCooldown(Long userId) {
        if (Boolean.TRUE.equals(redisObjectTemplate.hasKey(USER_ACTIVE_ROOM_PREFIX + userId + ":cooldown"))) {
            throw new BusinessException(MeetingErrorCode.ROOM_CREATION_TOO_FREQUENT);
        }
    }

    private String generateUniqueRoomId() {
        return "rm-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }

    private void createLiveKitRoom(String roomId) {
        try {
            Response<Room> response = roomServiceClient.createRoom(roomId, 300, 10).execute();
            validateRoomCreationResponse(response);
            Room room = response.body();
            if (room == null) {
                throw new BusinessException(MeetingErrorCode.ROOM_CREATION_FAILED);
            }
            log.info("LiveKit room created successfully: {} (SID: {})", room.getName(), room.getSid());
        } catch (Exception e) {
            log.error("Failed to create LiveKit room", e);
            throw new BusinessException(MeetingErrorCode.ROOM_CREATION_FAILED);
        }
    }

    private void validateRoomCreationResponse(Response<Room> response) throws Exception {
        if (!response.isSuccessful()) {
            String errorBody = response.errorBody() != null ? response.errorBody().string() : "no body";
            log.error("LiveKit API error: HTTP {} - {}", response.code(), errorBody);
            throw new BusinessException(MeetingErrorCode.ROOM_CREATION_FAILED);
        }
    }

    private RoomInfo buildRoomInfo(String roomId, CreateRoomRequest request, User host) {
        return RoomInfo.builder()
                .roomId(roomId)
                .displayName(request.displayName())
                .password(getPasswordOrEmpty(request.password()))
                .hostId(host.getId())
                .hostName(host.getName())
                .createdAt(LocalDateTime.now())
                .status(RoomStatus.WAITING)
                .hasAgent(false)
                .agentSid(null)
                .recordingStatus(RecordingStatus.INACTIVE)
                .segmentNumber(1)
                .videoPath(String.format("video-recording/%s", roomId)).build();
    }

    private String getPasswordOrEmpty(String password) {
        return password != null ? password : "";
    }

    private void saveRoomInfo(String roomId, RoomInfo roomInfo) {
        redisObjectTemplate.opsForValue().set(ROOM_INFO_PREFIX + roomId, roomInfo,
                ROOM_EXPIRATION_HOURS, TimeUnit.HOURS);
    }

    private void setCooldown(Long userId) {
        redisObjectTemplate.opsForValue().set(USER_ACTIVE_ROOM_PREFIX + userId + ":cooldown", "1",
                ROOM_CREATION_COOLDOWN_SECONDS, TimeUnit.SECONDS);
    }

    private void dispatchAgentToRoom(String roomId, String videoPath, Long hostId) {
        try {
            Map<String, Object> metadata = createAgentMetadata(roomId, hostId, videoPath);
            String metadataJson = objectMapper.writeValueAsString(metadata);
            Response<AgentDispatch> response = agentDispatchServiceClient
                    .createDispatch(roomId, agentName, metadataJson)
                    .execute();
            validateAgentDispatchResponse(response);
            AgentDispatch dispatch = response.body();
            log.info("Agent dispatched successfully - Dispatch ID: {}, Room: {}", dispatch.getId(), dispatch.getRoom());
        } catch (Exception e) {
            log.error("Error dispatching agent to room: {}", roomId, e);
        }
    }

    private Map<String, Object> createAgentMetadata(String roomId, Long hostId, String videoPath) {
        return Map.of("room_id", roomId, "host_id", hostId, "file_path", videoPath);
    }

    private void validateAgentDispatchResponse(Response<AgentDispatch> response) throws Exception {
        if (!response.isSuccessful() || response.body() == null) {
            String errorBody = response.errorBody() != null ? response.errorBody().string() : "no error body";
            log.warn("Failed to dispatch agent - HTTP {}: {}", response.code(), errorBody);
            throw new Exception("Agent dispatch failed");
        }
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

    private void validatePassword(RoomInfo roomInfo, String providedPassword) {
        if (roomInfo.getPassword() != null && !roomInfo.getPassword().isEmpty()
                && !roomInfo.getPassword().equals(providedPassword)) {
            throw new BusinessException(MeetingErrorCode.INVALID_PASSWORD);
        }
    }
}
