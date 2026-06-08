package com.fpt.ibom.dto.response;

import java.time.LocalDate;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ProjectResponse {
    private Long projId;
    private String name;
    private String description;
    private Boolean isCompleted;
    private LocalDate startDate;
    private LocalDate endDate;
    private String position;
    private Integer teamSize;
    private String responsibilities;
    private String technologiesUsed;
}
