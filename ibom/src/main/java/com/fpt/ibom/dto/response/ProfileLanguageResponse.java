package com.fpt.ibom.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Data
@Builder
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ProfileLanguageResponse {
    private Long profileLangId;
    private Long langId;
    private String name;
    private String level;
}
