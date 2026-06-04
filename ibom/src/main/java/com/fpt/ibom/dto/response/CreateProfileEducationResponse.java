package com.fpt.ibom.dto.response;

import java.time.LocalDate;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProfileEducationResponse {
    private UUID id;
    private String schoolName;
    private String degree;
    private String fieldOfStudy;
    private Boolean isCompleted;
    private LocalDate startDate;
    private LocalDate endDate;

}
