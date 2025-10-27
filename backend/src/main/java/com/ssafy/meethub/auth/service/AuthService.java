package com.ssafy.meethub.auth.service;

import com.ssafy.meethub.auth.dto.request.SigninRequest;
import com.ssafy.meethub.auth.dto.request.SignupRequest;
import com.ssafy.meethub.auth.dto.response.SigninResponse;
import com.ssafy.meethub.auth.exception.AuthErrorCode;
import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.common.security.JwtTokenProvider;
import com.ssafy.meethub.user.entity.User;
import com.ssafy.meethub.user.repository.UserRepository;
import com.ssafy.meethub.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserService userService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenService refreshTokenService;

    @Value("${jwt.access-token-validity}")
    private long accessTokenValidity;

    @Transactional
    public void signup(SignupRequest request) {
        userService.createUser(request.email(), request.name(), request.password());
    }

    @Transactional(readOnly = true)
    public SigninResponse signin(SigninRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new BusinessException(AuthErrorCode.INVALID_CREDENTIALS));

        if (user.isDeleted()) {
            throw new BusinessException(AuthErrorCode.INVALID_CREDENTIALS);
        }

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BusinessException(AuthErrorCode.INVALID_CREDENTIALS);
        }

        String accessToken = jwtTokenProvider.createAccessToken(user.getId());
        String refreshToken = jwtTokenProvider.createRefreshToken(user.getId());
        refreshTokenService.saveRefreshToken(user.getId(), refreshToken);

        return new SigninResponse(accessToken, "Bearer", accessTokenValidity / 1000);
    }

    public Long getUserIdFromAccessToken(String accessToken) {
        return jwtTokenProvider.getUserId(accessToken);
    }

    public String getRefreshToken(Long userId) {
        return refreshTokenService.getRefreshToken(userId)
                .orElseThrow(() -> new BusinessException(AuthErrorCode.REFRESH_TOKEN_NOT_FOUND));
    }

    @Transactional
    public void signout(Long userId) {
        refreshTokenService.deleteRefreshToken(userId);
    }
}
