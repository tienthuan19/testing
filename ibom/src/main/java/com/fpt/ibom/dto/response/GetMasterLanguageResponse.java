package com.fpt.ibom.dto.response;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class GetMasterLanguageResponse {
    private Long id;
    private String name;
    private String createdBy;
    private LocalDateTime createdAt;
}
