package com.ssafy.meethub.user.controller;

import com.ssafy.meethub.common.response.ApiResponse;
import com.ssafy.meethub.common.security.CustomUserDetails;
import com.ssafy.meethub.user.dto.request.ProfileUpdateRequest;
import com.ssafy.meethub.user.dto.response.ProfileResponse;
import com.ssafy.meethub.user.service.UserService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/me")
public class UserController implements UserApi {
    private final UserService userService;

    @Override
    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> withdrawal(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @CookieValue(name = "refreshToken") String refreshToken,
            HttpServletResponse response) {
        userService.deleteUser(userDetails.getUserId());

        Cookie cookie = new Cookie("refreshToken", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);  // 즉시 만료
        response.addCookie(cookie);

        return ResponseEntity.ok(ApiResponse.success("회원 탈퇴가 완료되었습니다."));
    }

    @Override
    @GetMapping
    public ResponseEntity<ApiResponse<ProfileResponse>> readProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ProfileResponse response = userService.readUser(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("프로필 조회에 성공하였습니다.", response));
    }

    @Override
    @PatchMapping
    public ResponseEntity<ApiResponse<Void>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ProfileUpdateRequest request) {
        userService.updateUser(userDetails.getUserId(), request.name());
        return ResponseEntity.ok(ApiResponse.success("프로필 수정에 성공하였습니다."));
    }
}
