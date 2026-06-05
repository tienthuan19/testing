package com.fpt.ibom.dto.request;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProjectRequest {

    private String description;
    private Boolean isCompleted;
    private LocalDate startDate;
    private LocalDate endDate;
    private String position;
    private Integer teamSize;
    private String responsibilities;
    private String technologiesUsed;
}

