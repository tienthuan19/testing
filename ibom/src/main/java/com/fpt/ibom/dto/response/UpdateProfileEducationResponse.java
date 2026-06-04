package com.fpt.ibom.dto.response;

import lombok.Data;
import lombok.Builder;


@Data
@Builder
public class UpdateProfileEducationResponse {
    private EducationResponse education;
}


