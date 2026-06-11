package com.fpt.ibom.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProjectProgrammingLanguagesResponse {
    private Long projectId;
    private Long programmingLanguagesId;
    private String programmingLanguagesName;
}
