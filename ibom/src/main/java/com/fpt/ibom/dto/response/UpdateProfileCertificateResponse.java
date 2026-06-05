package com.fpt.ibom.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UpdateProfileCertificateResponse {
    private CertificateResponse cert;
}
