package com.fpt.ibom.service.interfaces;

import java.util.UUID;


public interface CVService {
    
    
    byte[] generatePdf(UUID profileId);

    byte[] generateDocx(UUID profileId);


}
