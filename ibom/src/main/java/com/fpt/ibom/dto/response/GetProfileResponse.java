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
public class GetProfileResponse {
    private Profile profile;
    private String summary;
}
