package com.ssafy.meethub.common.security;

import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.report.Repository.ReportRepository;
import com.ssafy.meethub.report.Repository.ReportShareRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component("reportSecurity")
@RequiredArgsConstructor
public class ReportSecurity {

    private final ReportRepository reportRepository;
    private final ReportShareRepository reportShareRepository;

    public boolean canAccess(Long reportId, Long userId) {
        return isOwner(reportId, userId)
                || reportShareRepository.existsByReportIdAndUserId(reportId, userId);
    }

    public boolean canEdit(Long reportId, Long userId) {
        return isOwner(reportId, userId)
                || reportShareRepository.existsByReportIdAndUserIdAndPermission(
                reportId, userId, Permission.EDITOR
        );
    }

    private boolean isOwner(Long reportId, Long userId) {
        return reportRepository.isOwner(reportId, userId);
    }
}
