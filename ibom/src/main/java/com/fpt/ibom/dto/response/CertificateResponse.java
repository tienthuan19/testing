package com.fpt.ibom.dto.response;

import java.time.LocalDate;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CertificateResponse {
    private Long certID;
    private String name;
    private LocalDate issueDate;
}
