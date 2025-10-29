package com.ssafy.meethub.report.service;

import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.report.dto.request.UpdateReportRequest;
import com.ssafy.meethub.report.dto.request.UpdateScriptRequest;
import com.ssafy.meethub.report.dto.response.ReportResponse;
import com.ssafy.meethub.report.dto.response.ScriptResponse;
import com.ssafy.meethub.report.entity.Report;
import com.ssafy.meethub.report.entity.Script;
import com.ssafy.meethub.report.exception.ReportErrorCode;
import com.ssafy.meethub.report.repository.CommentRepository;
import com.ssafy.meethub.report.repository.ReportRepository;
import com.ssafy.meethub.report.repository.ScriptRepository;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository reportRepository;
    private final ScriptRepository scriptRepository;
    private final CommentRepository commentRepository;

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
    public void updateReport(Long userId, Long reportId, UpdateReportRequest request) {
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

    @Transactional(readOnly = true)
    @PreAuthorize("@reportSecurity.canAccess(#reportId, #userId)")
    public Page<ScriptResponse> getAllScripts(Long userId, Long reportId, Pageable pageable) {
        if (!reportRepository.existsByIdAndIsDeletedFalse(reportId)) {
            throw new BusinessException(ReportErrorCode.REPORT_NOT_FOUND);
        }

        Page<Script> scriptPage = scriptRepository.findAllByReportIdAndIsDeletedFalse(reportId, pageable);

        List<Long> scriptIds = scriptPage.getContent().stream()
                .map(Script::getId)
                .toList();

        Set<Long> scriptIdsWithComments = new HashSet<>(
                commentRepository.findScriptIdsWithComments(scriptIds)
        );

        return scriptPage.map(script ->
                ScriptResponse.from(script, scriptIdsWithComments.contains(script.getId()))
        );
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void updateScript(Long userId, Long reportId, Long scriptId, UpdateScriptRequest request) {
        if (!reportRepository.existsByIdAndIsDeletedFalse(reportId)) {
            throw new BusinessException(ReportErrorCode.REPORT_NOT_FOUND);
        }

        Script script = scriptRepository.findByIdAndIsDeletedFalse(scriptId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.SCRIPT_NOT_FOUND));

        script.updateContent(request);
    }
}
