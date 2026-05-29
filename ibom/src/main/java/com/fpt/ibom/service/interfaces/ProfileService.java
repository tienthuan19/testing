package com.fpt.ibom.service.interfaces;

import java.util.List;

import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.response.CreateProfileResponse;
import com.fpt.ibom.dto.response.GetProfileResponse;

public interface ProfileService {
    CreateProfileResponse createProfile (CreateProfileRequest createProfileRequest);
    List<GetProfileResponse> getProfilesByUserId(Long userId);
    com.fpt.ibom.entity.Profile getProfileById(java.util.UUID id);
    com.fpt.ibom.entity.Profile updateProfile(java.util.UUID id, com.fpt.ibom.dto.request.UpdateProfileRequest request);
}
