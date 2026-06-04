package com.fpt.ibom.dto.response;

import lombok.Builder;
import java.util.UUID;
import lombok.Data;

@Data
@Builder
public class CertificateResponse {
    private UUID profileID;
    private String name;
    private String issuer;
}
