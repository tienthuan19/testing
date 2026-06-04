package com.fpt.ibom.dto.request;

import java.time.LocalDate;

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
public class CreateProfileEducationRequest {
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
