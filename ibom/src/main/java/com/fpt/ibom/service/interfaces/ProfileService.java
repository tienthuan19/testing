package com.fpt.ibom.service.interfaces;

import java.util.List;
import java.util.UUID;

import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.response.CreateProfileResponse;
import com.fpt.ibom.dto.response.GetProfileResponse;
import com.fpt.ibom.dto.response.ViewProfileResponse;
import com.fpt.ibom.dto.request.*;
import com.fpt.ibom.dto.response.*;
import com.fpt.ibom.entity.Profile;

public interface ProfileService {
    CreateProfileResponse createProfile (CreateProfileRequest createProfileRequest);
    List<GetProfileResponse> getProfilesByUserId(Long userId);
    ViewProfileResponse getProfileById(UUID id);
    Profile updateAboutMe(java.util.UUID id, com.fpt.ibom.dto.request.UpdateAboutMeRequest request);

    CreateProfileEducationResponse createProfileEducation (UUID profileId, CreateProfileEducationRequest request);
    UpdateProfileEducationResponse updateProfileEducation (UUID profileId, Long id, UpdateProfileEducationRequest request);
}
