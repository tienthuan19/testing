package com.fpt.ibom.dto.request;

import com.fpt.ibom.entity.ProfileLanguage.LanguageLevel;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProfileLanguageRequest {

    @NotNull
    private Long languageId;

    @NotNull
    private LanguageLevel level;
}

