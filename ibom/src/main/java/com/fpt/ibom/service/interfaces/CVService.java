package com.fpt.ibom.service.interfaces;

import java.util.UUID;

import com.fpt.ibom.dto.response.DownloadResponse;
public interface CVService {

    byte[] generatePdf(UUID profileId);
    byte[] generateDocx(UUID profileId);
    byte[] preview (UUID profileId);
    DownloadResponse download(UUID profileId, String format, Long fileNameFormatId);
}
