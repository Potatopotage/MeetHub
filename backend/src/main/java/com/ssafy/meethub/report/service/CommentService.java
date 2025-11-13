package com.ssafy.meethub.report.service;

import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.report.dto.request.CommentRequest;
import com.ssafy.meethub.report.dto.request.CommentSolveRequest;
import com.ssafy.meethub.report.dto.response.CommentResponse;
import com.ssafy.meethub.report.entity.Comment;
import com.ssafy.meethub.report.exception.ReportErrorCode;
import com.ssafy.meethub.report.repository.CommentRepository;
import com.ssafy.meethub.user.entity.User;
import com.ssafy.meethub.user.service.UserService;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CommentService {

    private final ReportService reportService;
    private final CommentRepository commentRepository;
    private final UserService userService;

    @Transactional(readOnly = true)
    @PreAuthorize("@reportSecurity.canAccess(#reportId, #userId)")
    public List<CommentResponse> getAllComments(Long userId, Long reportId, Long scriptId) {
        reportService.validateReportScript(reportId, scriptId);

        List<Comment> comments = commentRepository.findAllWithUserByScriptIdAndIsDeletedFalse(scriptId);
        return comments.stream()
                .map(CommentResponse::from)
                .toList();
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void createComment(Long userId, Long reportId, Long scriptId, CommentRequest request) {
        reportService.validateReportScript(reportId, scriptId);

        User user = userService.getReferenceById(userId);
        Comment comment = Comment.create(request.content(), scriptId, user);
        commentRepository.save(comment);
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void updateComment(Long userId, Long reportId, Long commentId, CommentRequest request) {
        reportService.validateReport(reportId);
        Comment comment = validateCommentOwner(reportId, commentId, userId);
        comment.updateContent(request);
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void updateCommentSolve(Long userId, Long reportId, Long commentId, CommentSolveRequest request) {
        reportService.validateReport(reportId);
        Comment comment = validateComment(reportId, commentId);
        comment.updateSolved(request);
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void deleteComment(Long userId, Long reportId, Long commentId) {
        reportService.validateReport(reportId);
        Comment comment = validateCommentOwner(reportId, commentId, userId);
        comment.delete();
    }

    private Comment validateCommentOwner(Long reportId, Long commentId, Long userId) {
        Comment comment = validateComment(reportId, commentId);

        if (!Objects.equals(comment.getUser().getId(), userId)) {
            throw new BusinessException(ReportErrorCode.NOT_COMMENT_OWNER);
        }
        return comment;
    }

    private Comment validateComment(Long reportId, Long commentId) {
        Comment comment = commentRepository.findByIdAndIsDeletedFalse(commentId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.COMMENT_NOT_FOUND));

        reportService.validateReportScript(reportId, comment.getScriptId());
        return comment;
    }

}
