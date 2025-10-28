package com.ssafy.meethub.report.service;

import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.common.util.SummaryConverter;
import com.ssafy.meethub.report.Repository.ReportRepository;
import com.ssafy.meethub.report.dto.request.UpdateReportRequest;
import com.ssafy.meethub.report.dto.response.ReportResponse;
import com.ssafy.meethub.report.entity.Report;
import com.ssafy.meethub.report.exception.ReportErrorCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository reportRepository;
    private final SummaryConverter jsonConverter;

    @Transactional(readOnly = true)
    @PreAuthorize("@reportSecurity.canAccess(#reportId, #userId)")
    public ReportResponse getReport(Long userId, Long reportId) {
        Report report = reportRepository.findByIdAndIsDeletedFalse(reportId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.REPORT_NOT_FOUND));

        return ReportResponse.builder()
                .id(report.getId().intValue())
                .name(report.getName())
                .duration(report.getDuration())
                .videoUrl(report.getVideoPath())
                .summary(report.getSummary())
                .createdAt(report.getCreatedAt())
                .build();
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void updateReport(Long userId, Long reportId, @Valid UpdateReportRequest request) {
        Report report = reportRepository.findByIdAndIsDeletedFalse(reportId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.REPORT_NOT_FOUND));

        report.updateSummary(request.summary());
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void deleteReport(Long userId, Long reportId) {
        Report report = reportRepository.findByIdAndIsDeletedFalse(reportId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.REPORT_NOT_FOUND));

        report.delete();
    }
}
