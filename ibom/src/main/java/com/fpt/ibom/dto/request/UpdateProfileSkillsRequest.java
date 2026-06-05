package com.fpt.ibom.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileSkillsRequest {
    @Min(0)
    private Integer experienceYears;

    @NotBlank
    private String lastUsed;
}

