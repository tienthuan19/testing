package com.fpt.ibom.dto.response;

import com.fpt.ibom.entity.Profile;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProfileResponse {
    private Profile userProfile;
    private String message;
}
