package com.fpt.ibom.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CopyProfileRequest {
    @NotBlank (message="")
    private String profileName;
}
