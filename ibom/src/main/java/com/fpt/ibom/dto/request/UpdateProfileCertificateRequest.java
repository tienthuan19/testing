package com.fpt.ibom.dto.request;

import java.time.LocalDate;

import lombok.Builder;
import lombok.Data;


@Data
@Builder
public class UpdateProfileCertificateRequest {
    private String name;
    private LocalDate issueDate;
}
