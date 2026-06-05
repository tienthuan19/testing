package com.fpt.ibom.dto.request;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CreateProfileCertificateRequest {
    @NotBlank
    private String name;
    @NotNull
    private LocalDate issueDate;
}
