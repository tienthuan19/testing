package com.fpt.ibom.dto.request;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UpdateProfileEducationRequest {
    
    @NotBlank
    private String schoolName;

    @NotBlank
    private String degree;

    @NotBlank
    private String fieldOfStudy;

    @NotNull
    private Boolean isCompleted;

    @NotNull
    private LocalDate startDate;

    private LocalDate endDate;

}
