package com.ssafy.meethub.report.entity;

import com.ssafy.meethub.common.domain.BaseEntity;
import com.ssafy.meethub.report.dto.request.ScriptRequest;
import com.ssafy.meethub.report.dto.request.UpdateScriptRequest;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "script")
@Getter
@Builder(access = AccessLevel.PRIVATE)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Script extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String speaker;

    @Column(nullable = false)
    private String content;

    @Column(nullable = false)
    private Integer startTime;

    @Column(nullable = false)
    private Integer endTime;

    @Column(name = "record_file_id", nullable = false)
    private Long reportId;

    public static Script create(Long reportId, ScriptRequest request) {
        return Script.builder()
                .speaker(request.speaker())
                .content(request.content())
                .startTime(request.startTime())
                .endTime(request.endTime())
                .reportId(reportId)
                .build();
    }

    public void updateContent(UpdateScriptRequest request) {
        this.content = request.content();
    }
}
