package com.fpt.ibom.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateMasterSenioritiesRequest {
    @NotBlank
    private String name;

    private int fromExperience;

    private Integer toExperience;
}
