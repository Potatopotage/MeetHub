package com.ssafy.meethub.report.dto.response;

import com.ssafy.meethub.report.entity.Comment;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.media.Schema.RequiredMode;
import java.util.List;
import lombok.Builder;

@Builder
@Schema(description = "전체 댓글 조회 응답")
public record CommentListResponse(
        @Schema(description = "댓글 목록", requiredMode = RequiredMode.REQUIRED)
        List<CommentResponse> comments
) {
    public static CommentListResponse from(List<Comment> comments) {
        return CommentListResponse.builder()
                .comments(comments.stream()
                        .map(CommentResponse::from)
                        .toList())
                .build();
    }
}
