package com.fpt.ibom.dto.response;

import java.time.LocalDate;
import java.util.List;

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
    private List<ProjectProgrammingLanguagesResponse> programmingLanguages;
    private List<ProjectToolsResponse> tools;
}
