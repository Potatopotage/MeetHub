package com.ssafy.meethub.report.repository;

import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.report.entity.ReportShare;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReportShareRepository extends JpaRepository<ReportShare, Long> {

    boolean existsByReportIdAndUserIdAndPermission(Long reportId, Long userId, Permission permission);

    boolean existsByReportIdAndUserId(Long reportId, Long userId);

    Long countDistinctReportIdByReportIdInAndUserId(Collection<Long> reportIds, Long userId);

    @Modifying(clearAutomatically = true)
    @Query("""
            DELETE FROM ReportShare
            WHERE reportId IN :reportIds
            """)
    Integer bulkDeleteByReportIds(@Param("reportIds") List<Long> reportIds);

    @Query("SELECT rs FROM ReportShare rs JOIN FETCH rs.user WHERE rs.reportId = :reportId ORDER BY rs.permission")
    List<ReportShare> findAllWithUserByReportId(@Param("reportId") Long reportId);

    Optional<ReportShare> findById(Long id);
}
