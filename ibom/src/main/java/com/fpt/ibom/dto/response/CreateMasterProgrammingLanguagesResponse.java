package com.fpt.ibom.dto.response;

import com.fpt.ibom.entity.master.ProgrammingLanguages;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateMasterProgrammingLanguagesResponse {
    private ProgrammingLanguages programmingLanguages;
}
