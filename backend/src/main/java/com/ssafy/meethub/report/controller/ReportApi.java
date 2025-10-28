package com.ssafy.meethub.report.controller;

import com.ssafy.meethub.common.response.ApiResponse;
import com.ssafy.meethub.common.security.CustomUserDetails;
import com.ssafy.meethub.report.dto.request.UpdateReportRequest;
import com.ssafy.meethub.report.dto.response.ReportResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

@Tag(name = "회의록", description = "회의록 조회 및 관리 API")
public interface ReportApi {

    @Operation(summary = "회의록 상세 조회 API", description = "회의록을 상세 조회합니다.")
    @SecurityRequirement(name = "bearerAuth")
    ResponseEntity<ApiResponse<ReportResponse>> getReport(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long reportId);

    @Operation(summary = "회의록 수정 API", description = "회의록을 수정합니다.")
    @SecurityRequirement(name = "bearerAuth")
    ResponseEntity<ApiResponse<Void>> updateReport(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long reportId,
            @Valid @RequestBody UpdateReportRequest request);

    @Operation(summary = "회의록 삭제 API", description = "회의록을 삭제합니다.")
    @SecurityRequirement(name = "bearerAuth")
    ResponseEntity<ApiResponse<Void>> deleteReport(
            @Parameter(hidden = true) @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long reportId);
}
