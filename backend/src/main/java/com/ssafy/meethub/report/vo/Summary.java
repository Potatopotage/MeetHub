package com.ssafy.meethub.report.vo;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Summary {

    @NotNull(message = "키워드를 입력해주세요.")
    private List<String> keyword;

    @NotBlank(message = "요약 내용을 입력해주세요.")
    private String content;
}
