package com.ssafy.meethub.auth.dto.response;

public record SigninResponse(
        String accessToken,
        String tokenType,
        Long expiresIn
) {
}
