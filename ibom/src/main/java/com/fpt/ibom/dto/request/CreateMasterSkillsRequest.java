package com.fpt.ibom.dto.request;

import jakarta.validation.constraints.NotBlank;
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
public class CreateMasterSkillsRequest {
    @NotBlank (message = "Skill name must not be blank")
    private String name;
}
