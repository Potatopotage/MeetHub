package com.ssafy.meethub.report.service;

import com.ssafy.meethub.auth.service.email.EmailSender;
import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.common.exception.BusinessException;
import com.ssafy.meethub.meeting.model.RoomInfo;
import com.ssafy.meethub.meeting.service.MeetingManager;
import com.ssafy.meethub.meeting.service.MeetingService;
import com.ssafy.meethub.report.dto.request.CreateMockReportRequest;
import com.ssafy.meethub.report.dto.request.CreateReportRequest;
import com.ssafy.meethub.report.dto.request.ReportShareRequest;
import com.ssafy.meethub.report.dto.request.ScriptRequest;
import com.ssafy.meethub.report.dto.request.UpdatePermissionRequest;
import com.ssafy.meethub.report.dto.request.UpdateReportRequest;
import com.ssafy.meethub.report.dto.request.UpdateScriptRequest;
import com.ssafy.meethub.report.dto.response.CreateMockReportResponse;
import com.ssafy.meethub.report.dto.response.ReportPermissionResponse;
import com.ssafy.meethub.report.dto.response.ReportResponse;
import com.ssafy.meethub.report.dto.response.ScriptResponse;
import com.ssafy.meethub.report.entity.Report;
import com.ssafy.meethub.report.entity.ReportShare;
import com.ssafy.meethub.report.entity.Script;
import com.ssafy.meethub.report.exception.ReportErrorCode;
import com.ssafy.meethub.report.repository.CommentRepository;
import com.ssafy.meethub.report.repository.ReportRepository;
import com.ssafy.meethub.report.repository.ReportShareRepository;
import com.ssafy.meethub.report.repository.ScriptRepository;
import com.ssafy.meethub.user.entity.Folder;
import com.ssafy.meethub.user.entity.User;
import com.ssafy.meethub.user.service.FilesystemService;
import com.ssafy.meethub.user.service.UserService;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReportService {

    private final RedisTemplate<String, Object> redisObjectTemplate;

    private final ReportRepository reportRepository;
    private final ScriptRepository scriptRepository;
    private final CommentRepository commentRepository;
    private final ReportShareRepository reportShareRepository;

    private final UserService userService;
    private final FilesystemService filesystemService;
    private final MeetingService meetingService;
    private final ReportPermissionService reportPermissionService;

    private final EmailSender emailSender;

    @Value("${app.cors-origins}")
    private String frontendUrl;


    @Transactional
    public CreateMockReportResponse createMockReport(CreateMockReportRequest request) {
        String roomKey = MeetingManager.ROOM_INFO_PREFIX + request.roomId();
        RoomInfo roomInfo = (RoomInfo) redisObjectTemplate.opsForValue().get(roomKey);
        validateRoomAgent(roomInfo, request.roomId(), request.agentSid());

        Folder rootFolder = filesystemService.getRootFolder(roomInfo.getHostId());

        Report report = reportRepository.save(Report.createMock(roomInfo, rootFolder.getId()));

        return CreateMockReportResponse.builder()
                .reportId(report.getId())
                .build();
    }

    @Transactional
    public void completeReport(CreateReportRequest request) {
        String roomKey = MeetingManager.ROOM_INFO_PREFIX + request.roomId();
        RoomInfo roomInfo = (RoomInfo) redisObjectTemplate.opsForValue().get(roomKey);
        validateRoomAgent(roomInfo, request.roomId(), request.agentSid());

        Report report = reportRepository.findByIdAndIsDeletedFalse(request.reportId())
                .orElseThrow(() -> new BusinessException(ReportErrorCode.REPORT_NOT_FOUND));

        report.completeData(request);
        createScripts(report.getId(), request.scripts());
        meetingService.deleteRoom(roomInfo.getRoomId());
    }

    private void createScripts(Long reportId, List<ScriptRequest> scripts) {
        List<Script> newScripts = scripts.stream()
                .map(script -> Script.create(reportId, script))
                .toList();
        scriptRepository.saveAll(newScripts);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@reportSecurity.canAccess(#reportId, #userId)")
    public ReportResponse getReport(Long userId, Long reportId) {
        Report report = reportRepository.findByIdAndIsDeletedFalse(reportId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.REPORT_NOT_FOUND));

        Permission permission = reportPermissionService.getPermission(reportId, userId);
        boolean isOwner = reportRepository.isOwner(reportId, userId);
        return ReportResponse.of(report, permission, isOwner);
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

        reportPermissionService.evictCacheForReport(reportId);
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void shareReport(Long userId, Long reportId, ReportShareRequest request, String ownerName) {
        validateReportOwner(reportId, userId);
        User targetUser = userService.findByEmail(request.email());

        validateReportShare(userId, reportId, targetUser);

        ReportShare reportShare = ReportShare.create(reportId, targetUser, request.permission());
        reportShareRepository.save(reportShare);
        reportPermissionService.evictCache(reportId, targetUser.getId());

        Report report = reportRepository.findByIdAndIsDeletedFalse(reportId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.REPORT_NOT_FOUND));

        sendReportShareEmail(targetUser.getEmail(), ownerName, report.getName(), request.permission());
    }

    private void sendReportShareEmail(String targetEmail, String ownerName, String reportTitle, Permission permission) {
        String sharedReportsUrl = frontendUrl + "/sharedreports";
        Map<String, String> resourceInfo = Map.of(
                "resourceType", "회의록",
                "resourceName", reportTitle,
                "resourcePermission", permission.name()
        );
        emailSender.sendShareNotification(targetEmail, ownerName, resourceInfo, sharedReportsUrl);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public List<ReportPermissionResponse> getAllPermissions(Long userId, Long reportId) {
        validateReportOwner(reportId, userId);

        return reportShareRepository.findReportPermissionsWithFolder(reportId).stream()
                .map(ReportPermissionResponse::from)
                .toList();
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void updatePermission(Long userId, Long reportId, Long shareId, UpdatePermissionRequest request) {
        validateReportOwner(reportId, userId);

        ReportShare reportShare = reportShareRepository.findById(shareId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.REPORT_PERMISSION_NOT_FOUND));

        reportShare.updatePermission(request.permission());

        reportPermissionService.evictCache(reportId, userId);
    }

    @Transactional
    @PreAuthorize("@reportSecurity.canEdit(#reportId, #userId)")
    public void deletePermission(Long userId, Long reportId, Long shareId) {
        validateReportOwner(reportId, userId);

        ReportShare reportShare = reportShareRepository.findById(shareId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.INHERITED_FROM_FOLDER));

        reportShareRepository.delete(reportShare);

        reportPermissionService.evictCache(reportId, reportShare.getUser().getId());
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


    private void validateRoomAgent(RoomInfo roomInfo, String roomId, String agentSid) {
        if (roomInfo == null) {
            log.warn("Report creation failed - Room Not Found: roomId= {}", roomId);
            throw new BusinessException(ReportErrorCode.ROOM_ACCESS_DENIED);
        }

        if (!roomInfo.getAgentSid().equals(agentSid)) {
            log.warn("Report creation failed - Not Room Agent: roomId= {}, hostAgentId= {}, requestAgentId= {}",
                    roomInfo.getRoomId(), roomInfo.getAgentSid(), agentSid);
            throw new BusinessException(ReportErrorCode.ROOM_ACCESS_DENIED);
        }
    }

    private void validateReportOwner(Long reportId, Long userId) {
        validateReport(reportId);
        if (!reportRepository.isOwner(reportId, userId)) {
            throw new BusinessException(ReportErrorCode.NOT_REPORT_OWNER);
        }
    }

    void validateReport(Long reportId) {
        if (!reportRepository.existsByIdAndIsDeletedFalse(reportId)) {
            throw new BusinessException(ReportErrorCode.REPORT_NOT_FOUND);
        }
    }

    void validateReportScript(Long reportId, Long scriptId) {
        validateReport(reportId);
        Script script = scriptRepository.findByIdAndIsDeletedFalse(scriptId)
                .orElseThrow(() -> new BusinessException(ReportErrorCode.SCRIPT_NOT_FOUND));
        if (!Objects.equals(script.getReportId(), reportId)) {
            throw new BusinessException(ReportErrorCode.INVALID_SCRIPT_FOR_REPORT);
        }
    }


    private void validateReportShare(Long userId, Long reportId, User user) {
        if (userId.equals(user.getId())) {
            throw new BusinessException(ReportErrorCode.ALREADY_SHARED_REPORT);
        }

        if (reportShareRepository.existsByReportIdAndUserId(reportId, user.getId())) {
            throw new BusinessException(ReportErrorCode.ALREADY_SHARED_REPORT);
        }

        Integer result = reportShareRepository.hasAccessThroughFolder(reportId, userId);
        boolean hasAccess = result != null && result == 1;
        if (hasAccess) {
            throw new BusinessException(ReportErrorCode.ALREADY_HAS_FOLDER_PERMISSION);
        }
    }
}
