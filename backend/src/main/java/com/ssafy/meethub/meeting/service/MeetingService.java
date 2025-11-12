package com.ssafy.meethub.meeting.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.meeting.config.LiveKitConfig;
import com.ssafy.meethub.meeting.dto.request.CreateRoomRequest;
import com.ssafy.meethub.meeting.dto.request.JoinRoomRequest;
import com.ssafy.meethub.meeting.dto.request.RecordingRequest;
import com.ssafy.meethub.meeting.dto.response.TokenResponse;
import com.ssafy.meethub.meeting.exception.MeetingErrorCode;
import com.ssafy.meethub.meeting.model.RecordingStatus;
import com.ssafy.meethub.meeting.model.RoomInfo;
import com.ssafy.meethub.meeting.model.RoomStatus;
import com.ssafy.meethub.user.entity.User;
import com.ssafy.meethub.user.exception.UserErrorCode;
import com.ssafy.meethub.user.repository.UserRepository;
import io.livekit.server.AccessToken;
import io.livekit.server.AgentDispatchServiceClient;
import io.livekit.server.RoomAdmin;
import io.livekit.server.RoomJoin;
import io.livekit.server.RoomName;
import io.livekit.server.RoomServiceClient;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import livekit.LivekitAgentDispatch.AgentDispatch;
import livekit.LivekitModels.DataPacket;
import livekit.LivekitModels.Room;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import retrofit2.Response;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
@Slf4j
public class MeetingService {

    public static final String ROOM_INFO_PREFIX = "meeting:room:";
    private static final String USER_ACTIVE_ROOM_PREFIX = "meeting:user:";
    private static final long ROOM_EXPIRATION_HOURS = 24;
    private static final long TOKEN_TTL_HOURS = 1;
    private static final long ROOM_CREATION_COOLDOWN_SECONDS = 5;
    private final UserRepository userRepository;
    private final LiveKitConfig liveKitConfig;
    private final RoomServiceClient roomServiceClient;
    private final AgentDispatchServiceClient agentDispatchServiceClient;
    private final RedisTemplate<String, Object> redisObjectTemplate;
    private final ObjectMapper objectMapper;
    @Value("${agent.name}")
    private String agentName;

    public TokenResponse createRoom(Long userId, CreateRoomRequest request) {
        User host = getUserById(userId);
        checkCooldown(userId);
        String roomId = generateUniqueRoomId();
        createLiveKitRoom(roomId);
        RoomInfo roomInfo = buildRoomInfo(roomId, request, host);
        saveRoomInfo(roomId, roomInfo);
        setCooldown(userId);
        dispatchAgentToRoom(roomId, roomInfo.getVideoPath(), host.getId());
        AccessToken hostToken = createHostToken(roomId, host);
        log.info("Room created - ID: {}, Display: '{}', Host: {}",
                roomId, request.displayName(), host.getName());
        return buildTokenResponse(roomId, request.displayName(), host.getId(), hostToken);
    }

    private User getUserById(Long userId) {
        return userRepository.findById(userId).orElseThrow(() -> new BusinessException(UserErrorCode.NOT_FOUND_USER));
    }

    private void checkCooldown(Long userId) {
        if (redisObjectTemplate.hasKey(USER_ACTIVE_ROOM_PREFIX + userId + ":cooldown")) {
            throw new BusinessException(MeetingErrorCode.ROOM_CREATION_TOO_FREQUENT);
        }
    }

    private RoomInfo buildRoomInfo(String roomId, CreateRoomRequest request, User host) {
        return RoomInfo.builder().roomId(roomId).displayName(request.displayName())
                .password(getPasswordOrEmpty(request.password())).hostId(host.getId()).hostName(host.getName())
                .createdAt(LocalDateTime.now()).status(RoomStatus.WAITING).hasAgent(false).agentSid(null)
                .recordingStatus(RecordingStatus.INACTIVE).segmentNumber(1)
                .videoPath(String.format("video-recording/%s", roomId)).build();
    }

    private void saveRoomInfo(String roomId, RoomInfo roomInfo) {
        redisObjectTemplate.opsForValue().set(ROOM_INFO_PREFIX + roomId, roomInfo,
                ROOM_EXPIRATION_HOURS, TimeUnit.HOURS);
    }

    private void setCooldown(Long userId) {
        redisObjectTemplate.opsForValue().set(USER_ACTIVE_ROOM_PREFIX + userId + ":cooldown", "1",
                ROOM_CREATION_COOLDOWN_SECONDS, TimeUnit.SECONDS);
    }

    private AccessToken createHostToken(String roomId, User host) {
        AccessToken hostToken = generateToken(roomId);
        hostToken.setName(host.getName());
        hostToken.setIdentity(host.getId() + "-" + UUID.randomUUID());
        hostToken.addGrants(new RoomAdmin(true));
        return hostToken;
    }

    private TokenResponse buildTokenResponse(String roomId, String displayName, Long hostId, AccessToken token) {
        return TokenResponse.builder().roomId(roomId).displayName(displayName).hostId(hostId)
                .token(token.toJwt()).serverUrl(liveKitConfig.getLivekitUrl().replace("https://", "wss://")).build();
    }

    private String getPasswordOrEmpty(String password) {
        return password != null ? password : "";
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

    public TokenResponse joinRoom(Long userId, JoinRoomRequest request) {
        User user = getUserById(userId);
        RoomInfo roomInfo = getRoomInfo(request.roomId());
        validatePassword(roomInfo, request.password());
        if (Objects.equals(userId, roomInfo.getHostId())) {
            AccessToken hostToken = createHostToken(request.roomId(), user);
            return buildTokenResponse(request.roomId(), roomInfo.getDisplayName(), roomInfo.getHostId(), hostToken);
        }
        AccessToken participantToken = createParticipantToken(request.roomId(), user);
        return buildTokenResponse(request.roomId(), roomInfo.getDisplayName(), roomInfo.getHostId(), participantToken);
    }

    private RoomInfo getRoomInfo(String roomId) {
        Object roomData = redisObjectTemplate.opsForValue().get(ROOM_INFO_PREFIX + roomId);
        if (roomData == null) {
            throw new BusinessException(MeetingErrorCode.ROOM_NOT_FOUND);
        }
        return convertToRoomInfo(roomData);
    }

    private void validatePassword(RoomInfo roomInfo, String providedPassword) {
        if (roomInfo.getPassword() != null && !roomInfo.getPassword().isEmpty()
                && !roomInfo.getPassword().equals(providedPassword)) {
            throw new BusinessException(MeetingErrorCode.INVALID_PASSWORD);
        }
    }

    private AccessToken createParticipantToken(String roomId, User user) {
        AccessToken participantToken = generateToken(roomId);
        participantToken.setName(user.getName());
        participantToken.setIdentity(user.getId() + "-" + UUID.randomUUID());
        return participantToken;
    }

    private AccessToken generateToken(String roomName) {
        try {
            AccessToken token = new AccessToken(liveKitConfig.getApiKey(), liveKitConfig.getApiSecret());
            token.setTtl(TimeUnit.HOURS.toMillis(TOKEN_TTL_HOURS));
            token.addGrants(new RoomJoin(true), new RoomName(roomName));
            return token;
        } catch (Exception e) {
            log.error("Error generating token", e);
            throw new BusinessException(MeetingErrorCode.TOKEN_GENERATION_FAILED);
        }
    }

    private RoomInfo convertToRoomInfo(Object roomData) {
        if (!(roomData instanceof RoomInfo)) {
            log.error("Failed to convert room data to RoomInfo");
            throw new BusinessException(MeetingErrorCode.ROOM_NOT_FOUND);
        }
        return (RoomInfo) roomData;
    }

    private void dispatchAgentToRoom(String roomId, String videoPath, Long hostId) {
        try {
            Map<String, Object> metadata = createAgentMetadata(roomId, hostId, videoPath);
            String metadataJson = objectMapper.writeValueAsString(metadata);
            Response<AgentDispatch> response = agentDispatchServiceClient
                    .createDispatch(roomId, agentName, metadataJson).execute();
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

    private void sendRecordingStartCommand(String roomId, Integer segmentNumber, String agentSid) {
        try {
            String commandJson = objectMapper.writeValueAsString(createStartRecordingCommand(segmentNumber));
            Response<Void> response = liveKitConfig.roomServiceClient()
                    .sendData(roomId, commandJson.getBytes(), DataPacket.Kind.RELIABLE,
                            Collections.singletonList(agentSid)).execute();
            if (!response.isSuccessful()) {
                log.error("Failed to send start_recording command");
                return;
            }
            log.info("✅ Recording start command sent - Segment_Number:{}, AgentSid: {}", segmentNumber, agentSid);
        } catch (Exception e) {
            log.error("Error sending start_recording command", e);
        }
    }

    private Map<String, String> createStartRecordingCommand(Integer segmentNumber) {
        return Map.of("command", "start_recording", "segment_number", segmentNumber.toString());
    }

    private void sendRecordingStopCommand(String roomId, String agentSid) {
        try {
            String commandJson = objectMapper.writeValueAsString(createStopRecordingCommand());
            Response<Void> response = liveKitConfig.roomServiceClient()
                    .sendData(roomId, commandJson.getBytes(), DataPacket.Kind.RELIABLE,
                            Collections.singletonList(agentSid)).execute();
            if (!response.isSuccessful()) {
                log.error("Failed to send stop_recording command");
                return;
            }
            log.info("✅ Recording stop command sent");
        } catch (Exception e) {
            log.error("Error sending stop recording command", e);
        }
    }

    private Map<String, Object> createStopRecordingCommand() {
        return Map.of("command", "stop_recording");
    }

    public void deleteRoom(String roomId) {
        redisObjectTemplate.delete(ROOM_INFO_PREFIX + roomId);
    }
}
