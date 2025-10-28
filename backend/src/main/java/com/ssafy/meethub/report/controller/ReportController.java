package com.ssafy.meethub.report.controller;

import com.ssafy.meethub.common.response.ApiResponse;
import com.ssafy.meethub.common.security.CustomUserDetails;
import com.ssafy.meethub.report.dto.request.UpdateReportRequest;
import com.ssafy.meethub.report.dto.response.ReportResponse;
import com.ssafy.meethub.report.service.ReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
public class ReportController implements ReportApi {

    private final ReportService reportService;

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ReportResponse>> getReport(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable(value = "id") Long reportId) {
        ReportResponse response = reportService.getReport(userDetails.getUserId(), reportId);
        return ResponseEntity.ok(ApiResponse.success("회의록 상세 조회에 성공하였습니다.", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> updateReport(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable(value = "id") Long reportId,
            @Valid @RequestBody UpdateReportRequest request) {
        reportService.updateReport(userDetails.getUserId(), reportId, request);
        return ResponseEntity.ok(ApiResponse.success("회의록 수정에 성공하였습니다."));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReport(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable(value = "id") Long reportId) {
        reportService.deleteReport(userDetails.getUserId(), reportId);
        return ResponseEntity.ok(ApiResponse.success("회의록 삭제에 성공하였습니다."));
    }
}
