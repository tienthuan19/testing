package com.fpt.ibom.dto.response;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProjectResponse {
    private Long projectId;
    private UUID profileId;
    private String name;
    private String description;
    private Boolean isCompleted;
    private LocalDate startDate;
    private LocalDate endDate;
    private String position;
    private Integer teamSize;
    private String responsibilities;
    private List<ProjectToolsResponse> projectTools;
    private List<ProjectProgrammingLanguagesResponse> projectProgrammingLanguages;
}


