package com.fpt.ibom.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProfileSkillsResponse {
    private Long profileSkillId;
    private Long skillId;
    private String skillName;
    private int experienceYears;
    private String lastUsed;
}

