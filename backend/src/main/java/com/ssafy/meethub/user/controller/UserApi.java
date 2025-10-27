package com.ssafy.meethub.user.controller;

import com.ssafy.meethub.common.response.ApiResponse;
import com.ssafy.meethub.common.security.CustomUserDetails;
import com.ssafy.meethub.user.dto.request.ProfileUpdateRequest;
import com.ssafy.meethub.user.dto.response.ProfileResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestBody;

@Tag(name = "사용자", description = "사용자 정보 및 개인 파일 시스템 관리 API")
public interface UserApi {
    @Operation(
            summary = "회원 탈퇴 API",
            description = "회원 탈퇴를 진행합니다."
    )
    ResponseEntity<ApiResponse<Void>> withdrawal(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @CookieValue(name = "refreshToken") String refreshToken,
            HttpServletResponse response);

    @Operation(
            summary = "프로필 조회 API",
            description = "사용자 프로필을 조회합니다."
    )
    ResponseEntity<ApiResponse<ProfileResponse>> readProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails);

    @Operation(
            summary = "프로필 수정 API",
            description = "사용자 정보를 수정합니다."
    )
    ResponseEntity<ApiResponse<Void>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ProfileUpdateRequest request);
}
