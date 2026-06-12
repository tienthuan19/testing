package com.fpt.ibom.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@Builder
@NoArgsConstructor
@Getter
@Setter
@AllArgsConstructor
public class UpdateMasterSenioritiesRequest {
    @NotBlank
    private String name;

    @NotNull
    private int fromExperience;

    private Integer toExperience;
}
