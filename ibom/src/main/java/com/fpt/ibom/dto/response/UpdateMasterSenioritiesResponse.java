package com.fpt.ibom.dto.response;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UpdateMasterSenioritiesResponse {
    private Long id;
    private String name;
    private int fromExperience;
    private int toExperience;
    private String createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
