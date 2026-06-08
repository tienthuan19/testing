package com.fpt.ibom.dto.response;

import java.time.LocalDate;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class EducationResponse {
    private Long eduId;
    private String schoolname;
    private String degree;
    private String fieldOfStudy;
    private boolean isCompleted;
    private LocalDate startDate;
    private LocalDate endDate;
}
