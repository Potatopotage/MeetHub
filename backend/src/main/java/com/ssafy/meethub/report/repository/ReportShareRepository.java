package com.ssafy.meethub.report.repository;

import com.ssafy.meethub.common.domain.Permission;
import com.ssafy.meethub.report.entity.ReportShare;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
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

    // 기존 + 추가
    @Query(value = """
            WITH RECURSIVE folder_hierarchy AS (
                SELECT f.id, f.parent_id
                FROM folder f
                JOIN record_file r ON r.folder_id = f.id
                WHERE r.id = :reportId

                UNION ALL

                SELECT f.id, f.parent_id
                FROM folder f
                JOIN folder_hierarchy fh ON f.id = fh.parent_id
            )
            SELECT COALESCE(
                MAX(CASE
                    WHEN rfs.permission = 'EDITOR' THEN 'EDITOR'
                    WHEN fs.permission = 'EDITOR' THEN 'EDITOR'
                    WHEN rfs.permission = 'VIEWER' THEN 'VIEWER'
                    WHEN fs.permission = 'VIEWER' THEN 'VIEWER'
                END),
                NULL
            )
            FROM folder_hierarchy fh
            LEFT JOIN record_file_share rfs ON rfs.record_file_id = :reportId AND rfs.user_id = :userId
            LEFT JOIN folder_share fs ON fs.folder_id = fh.id AND fs.user_id = :userId
            """, nativeQuery = true)
    Permission findEffectivePermission(@Param("reportId") Long reportId, @Param("userId") Long userId);

    @Query(value = """
            SELECT r.id, r.folder_id, r.name, rs.permission, r.duration, r.created_at
            FROM record_file_share rs
            JOIN record_file r ON rs.record_file_id = r.id
            WHERE rs.user_id = :userId AND r.is_deleted = false
            ORDER BY r.name
            """, nativeQuery = true)
    List<SharedFileProjection> findSharedFilesByUserId(@Param("userId") Long userId);

    // 폴더 권한 체크
    @Query(value = """
            WITH RECURSIVE folder_ancestors AS (
                SELECT f.id, f.parent_id
                FROM folder f
                JOIN record_file r ON r.folder_id = f.id
                WHERE r.id = :reportId AND r.is_deleted = false

                UNION ALL

                SELECT f.id, f.parent_id
                FROM folder_ancestors fa
                JOIN folder f ON f.id = fa.parent_id
                WHERE f.is_deleted = false
            )
            SELECT CASE WHEN COUNT(*) > 0 THEN 1 ELSE 0 END
            FROM folder_ancestors fa
            JOIN folder_share fs ON fs.folder_id = fa.id
            WHERE fs.user_id = :userId
            """, nativeQuery = true)
    Integer hasAccessThroughFolder(@Param("reportId") Long reportId, @Param("userId") Long userId);

    // 폴더 권한 포함 권한 목록 조회
    @Query(value = """
            SELECT DISTINCT
                rs.id as id,
                u.id as userId,
                u.email as email,
                u.name as name,
                rs.permission as permission,
                1 as isDirect
            FROM record_file_share rs
            JOIN user u ON u.id = rs.user_id
            WHERE rs.record_file_id = :reportId AND u.is_deleted = false

            UNION

            SELECT DISTINCT
                NULL as id,
                u.id as userId,
                u.email as email,
                u.name as name,
                fs.permission as permission,
                0 as isDirect
            FROM record_file r
            JOIN folder f ON f.id = r.folder_id
            JOIN LATERAL (
                WITH RECURSIVE folder_ancestors AS (
                    SELECT id, parent_id
                    FROM folder
                    WHERE id = f.id AND is_deleted = false

                    UNION ALL

                    SELECT f2.id, f2.parent_id
                    FROM folder_ancestors fa
                    JOIN folder f2 ON f2.id = fa.parent_id
                    WHERE f2.is_deleted = false
                )
                SELECT * FROM folder_ancestors
            ) fa ON 1=1
            JOIN folder_share fs ON fs.folder_id = fa.id
            JOIN user u ON u.id = fs.user_id
            WHERE r.id = :reportId
              AND r.is_deleted = false
              AND u.is_deleted = false
              AND NOT EXISTS (
                  SELECT 1 FROM record_file_share rs2
                  WHERE rs2.record_file_id = :reportId AND rs2.user_id = u.id
              )
            ORDER BY email
            """, nativeQuery = true)
    List<ReportPermissionProjection> findReportPermissionsWithFolder(@Param("reportId") Long reportId);

    interface SharedFileProjection {
        Long getId();

        Long getFolderId();

        String getName();

        String getPermission();

        Integer getDuration();

        LocalDateTime getCreatedAt();
    }

    interface ReportPermissionProjection {
        Long getId();

        Long getUserId();

        String getEmail();

        String getName();

        String getPermission();

        Integer getIsDirect();
    }
}
