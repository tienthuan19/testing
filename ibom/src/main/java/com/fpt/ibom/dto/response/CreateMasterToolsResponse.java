package com.fpt.ibom.dto.response;

import com.fpt.ibom.entity.master.Tools;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CreateMasterToolsResponse {
    private Tools Tools;
}
