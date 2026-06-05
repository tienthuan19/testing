package com.fpt.ibom.dto.response;

import java.time.LocalDate;
import java.util.UUID;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CertificateResponse {
    private UUID profileID;
    private String name;
    private LocalDate issueDate;
}
