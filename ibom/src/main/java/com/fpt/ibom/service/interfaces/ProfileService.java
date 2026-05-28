package com.fpt.ibom.service.interfaces;

import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.response.CreateProfileResponse;

public interface ProfileService {
    CreateProfileResponse createProfile (CreateProfileRequest createProfileRequest);
    // CopyProfileResponse copyProfile (UUID sourceProfileId, String profileName, Long currentUserId);
}
