package com.fpt.ibom.dto.response;

import com.fpt.ibom.entity.master.MasterLanguage;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateMasterLanguageResponse {
    private MasterLanguage masterLanguage;
}
