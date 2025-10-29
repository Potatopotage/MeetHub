package com.ssafy.meethub.report.service;

import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.report.dto.request.CommentRequest;
import com.ssafy.meethub.report.dto.request.UpdateReportRequest;
import com.ssafy.meethub.report.dto.request.UpdateScriptRequest;
import com.ssafy.meethub.report.dto.response.CommentListResponse;
import com.ssafy.meethub.report.dto.response.ReportResponse;
import com.ssafy.meethub.report.dto.response.ScriptResponse;
import com.ssafy.meethub.report.entity.Comment;
import com.ssafy.meethub.report.entity.Report;
import com.ssafy.meethub.report.entity.Script;
import com.ssafy.meethub.report.exception.ReportErrorCode;
import com.ssafy.meethub.report.repository.CommentRepository;
import com.ssafy.meethub.report.repository.ReportRepository;
import com.ssafy.meethub.report.repository.ScriptRepository;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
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

        return ReportResponse.from(report);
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
        validateReport(reportId);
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
        validateReport(reportId);
        Script script = scriptRepository.findByIdAndIsDeletedFalse(scriptId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.SCRIPT_NOT_FOUND));

        script.updateContent(request);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@reportSecurity.canAccess(#reportId, #userId)")
    public CommentListResponse getAllComments(Long userId, Long reportId, Long scriptId) {
        validateReport(reportId);
        validateScript(scriptId);

        List<Comment> comments = commentRepository.findAllByScriptIdAndIsDeletedFalse(scriptId);
        return CommentListResponse.from(comments);
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void createComment(Long userId, Long reportId, Long scriptId, CommentRequest request) {
        validateReport(reportId);
        validateScript(scriptId);

        Comment comment = Comment.create(request.content(), scriptId, userId);
        commentRepository.save(comment);
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void updateComment(Long userId, Long reportId, Long commentId, CommentRequest request) {
        validateReport(reportId);
        Comment comment = validateComment(commentId, userId);
        comment.updateContent(request);
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void deleteComment(Long userId, Long reportId, Long commentId) {
        validateReport(reportId);
        Comment comment = validateComment(commentId, userId);
        comment.delete();
    }

    private void validateReport(Long reportId) {
        if (!reportRepository.existsByIdAndIsDeletedFalse(reportId)) {
            throw new BusinessException(ReportErrorCode.REPORT_NOT_FOUND);
        }
    }

    private void validateScript(Long scriptId) {
        if (!scriptRepository.existsByIdAndIsDeletedFalse(scriptId)) {
            throw new BusinessException(ReportErrorCode.SCRIPT_NOT_FOUND);
        }
    }

    private Comment validateComment(Long commentId, Long userId) {
        Comment comment = commentRepository.findByIdAndIsDeletedFalse(commentId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.COMMENT_NOT_FOUND));

        if (!Objects.equals(comment.getUserId(), userId)) {
            throw new BusinessException(ReportErrorCode.NOT_COMMENT_OWNER);
        }
        return comment;
    }
}
