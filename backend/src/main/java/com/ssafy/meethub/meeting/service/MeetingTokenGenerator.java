package com.ssafy.meethub.meeting.service;

import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.meeting.config.LiveKitConfig;
import com.ssafy.meethub.meeting.dto.response.CreateRoomResponse;
import com.ssafy.meethub.meeting.dto.response.JoinRoomResponse;
import com.ssafy.meethub.meeting.exception.MeetingErrorCode;
import com.ssafy.meethub.user.entity.User;
import io.livekit.server.AccessToken;
import io.livekit.server.RoomAdmin;
import io.livekit.server.RoomJoin;
import io.livekit.server.RoomName;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class MeetingTokenGenerator {

    private static final long TOKEN_TTL_HOURS = 6;
    private final LiveKitConfig liveKitConfig;

    public AccessToken createHostToken(String roomId, User host) {
        AccessToken hostToken = generateToken(roomId);
        hostToken.setName(host.getName());
        hostToken.setIdentity(host.getId() + "-" + UUID.randomUUID());
        hostToken.addGrants(new RoomAdmin(true));
        return hostToken;
    }

    public AccessToken createParticipantToken(String roomId, User user) {
        AccessToken participantToken = generateToken(roomId);
        participantToken.setName(user.getName());
        participantToken.setIdentity(user.getId() + "-" + UUID.randomUUID());
        return participantToken;
    }

    public CreateRoomResponse CreateTokenResponse(String roomId, String displayName, Long hostId, AccessToken token) {
        return CreateRoomResponse.builder()
                .roomId(roomId)
                .displayName(displayName)
                .hostId(hostId)
                .token(token.toJwt())
                .serverUrl(liveKitConfig.getLivekitUrl().replace("https://", "wss://"))
                .createdAt(LocalDateTime.now())
                .build();
    }

    public JoinRoomResponse JoinTokenResponse(String roomId, String displayName, Long hostId, AccessToken token) {
        return JoinRoomResponse.builder()
                .roomId(roomId)
                .displayName(displayName)
                .hostId(hostId)
                .token(token.toJwt())
                .serverUrl(liveKitConfig.getLivekitUrl().replace("https://", "wss://"))
                .build();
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
}
