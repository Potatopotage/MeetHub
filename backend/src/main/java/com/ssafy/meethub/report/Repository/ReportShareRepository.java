package com.ssafy.meethub.report.Repository;

import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.report.entity.ReportShare;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportShareRepository extends JpaRepository<ReportShare, Long> {

    boolean existsByReportIdAndUserIdAndPermission(Long reportId, Long userId, Permission permission);

    boolean existsByReportIdAndUserId(Long reportId, Long userId);
}
