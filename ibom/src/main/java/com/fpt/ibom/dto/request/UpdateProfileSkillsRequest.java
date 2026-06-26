package com.fpt.ibom.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
@Data
@Builder
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileSkillsRequest {
    
    @NotNull
    private Long skillId;

    @Min(0)
    private Integer experienceYears;

    @NotBlank
    private String lastUsed;
}

