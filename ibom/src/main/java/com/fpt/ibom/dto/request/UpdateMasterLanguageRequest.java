package com.fpt.ibom.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UpdateMasterLanguageRequest {
    @NotBlank
    private String name;
}
