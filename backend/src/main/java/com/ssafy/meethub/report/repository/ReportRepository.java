package com.ssafy.meethub.report.repository;

import com.ssafy.meethub.report.entity.Report;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReportRepository extends JpaRepository<Report, Long> {
    Optional<Report> findByIdAndIsDeletedFalse(Long id);

    @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END " +
            "FROM Report r JOIN Folder f ON r.folderId = f.id " +
            "WHERE r.id = :reportId AND f.userId = :userId AND r.isDeleted = false")
    boolean isOwner(@Param("reportId") Long reportId, @Param("userId") Long userId);

    boolean existsByIdAndIsDeletedFalse(Long id);
}
