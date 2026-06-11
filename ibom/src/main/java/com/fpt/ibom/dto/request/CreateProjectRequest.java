package com.fpt.ibom.dto.request;

import java.time.LocalDate;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProjectRequest {

    @NotBlank
    private String name;

    @NotBlank
    private String description;

    @NotNull
    private Boolean isCompleted;

    @NotNull
    private LocalDate startDate;

    private LocalDate endDate;

    @NotBlank
    private String position;

    @NotNull
    @Min(1)
    private Integer teamSize;

    private String responsibilities;

    private java.util.List<Long> programmingLanguageIds;

    private java.util.List<Long> toolIds;

}


