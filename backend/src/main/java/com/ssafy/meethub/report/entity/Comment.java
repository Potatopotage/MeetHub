package com.ssafy.meethub.report.entity;

import com.ssafy.meethub.common.domain.BaseEntity;
import com.ssafy.meethub.report.dto.request.CommentRequest;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "comment")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Comment extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, columnDefinition = "TINYINT")
    private Boolean isSolved = false;

    @Column(nullable = false)
    private String content;

    @Column(nullable = false)
    private Long scriptId;

    @Column(nullable = false)
    private Long userId;

    @Builder(access = AccessLevel.PRIVATE)
    private Comment(String content, Long scriptId, Long userId, Boolean isSolved) {
        this.content = content;
        this.scriptId = scriptId;
        this.userId = userId;
        this.isSolved = isSolved;
    }

    public static Comment create(String content, Long scriptId, Long userId) {
        return Comment.builder()
                .content(content)
                .scriptId(scriptId)
                .userId(userId)
                .isSolved(false)
                .build();
    }

    public void updateContent(CommentRequest request) {
        this.content = request.content();
    }
}
