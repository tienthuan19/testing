package com.fpt.ibom.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ProfileLanguageResponse {
    private Long langId;
    private String name;
    private String level;
}
