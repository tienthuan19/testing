package com.fpt.ibom.dto.response;

import lombok.Builder;
import lombok.Data;


@Data
@Builder
public class ProfileSkillsResponse {
    private Long skillId;
    private String skillName;
    private int experienceYears;
    private String lastUsed;

}
