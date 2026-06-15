package com.fpt.ibom.dto.response;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GetMasterSenioritiesResponse {
    private Long id;
    private String name;
    private Integer fromExperience;
    private Integer toExperience;
    private String createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
