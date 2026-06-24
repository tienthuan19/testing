package com.fpt.ibom.dto.response;

import lombok.Builder;
import lombok.Data;


@Data
@Builder
public class ProfileSkillsResponse {
    /**
     * PK of ProfileSkills row (used by update/delete endpoints).
     */
    private Long profileSkillId;

    /**
     * Master skill id.
     */
    private Long skillId;
    private String skillName;
    private int experienceYears;
    private String lastUsed;

}
