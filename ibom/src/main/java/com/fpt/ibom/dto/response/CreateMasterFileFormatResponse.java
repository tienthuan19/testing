package com.fpt.ibom.dto.response;
import com.fpt.ibom.entity.master.FileFormats;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateMasterFileFormatResponse {
    FileFormats masterFileFormat;
}
