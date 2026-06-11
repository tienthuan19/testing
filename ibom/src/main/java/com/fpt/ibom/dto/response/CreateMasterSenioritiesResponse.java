package com.fpt.ibom.dto.response;

import com.fpt.ibom.entity.master.Seniorities;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CreateMasterSenioritiesResponse {
    Seniorities masterSeniorities;
}
