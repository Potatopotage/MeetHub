package com.ssafy.meethub.user.dto.response;

import com.ssafy.meethub.report.entity.Report;
import java.time.LocalDateTime;
import lombok.Builder;

@Builder
public record FileResponse(
        Long id,
        String name,
        Integer duration,
        LocalDateTime createdAt
) {
    public static FileResponse from(Report report) {
        return FileResponse.builder()
                .id(report.getId())
                .name(report.getName())
                .duration(report.getDuration())
                .createdAt(report.getCreatedAt())
                .build();
    }
}
