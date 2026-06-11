package com.fpt.ibom.service.interfaces;

import java.util.List;
import java.util.UUID;

import com.fpt.ibom.dto.request.CreateProfileCertificateRequest;
import com.fpt.ibom.dto.request.CreateProfileEducationRequest;
import com.fpt.ibom.dto.request.CreateProfileLanguageRequest;
import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.request.CreateProfileSkillsRequest;
import com.fpt.ibom.dto.request.CreateProjectProgrammingLanguagesRequest;
import com.fpt.ibom.dto.request.CreateProjectRequest;
import com.fpt.ibom.dto.request.CreateProjectToolsRequest;
import com.fpt.ibom.dto.request.UpdateProfileCertificateRequest;
import com.fpt.ibom.dto.request.UpdateProfileEducationRequest;
import com.fpt.ibom.dto.request.UpdateProfileLanguageRequest;
import com.fpt.ibom.dto.request.UpdateProfileSkillsRequest;
import com.fpt.ibom.dto.request.UpdateProjectRequest;
import com.fpt.ibom.dto.response.CreateProfileCertificateResponse;
import com.fpt.ibom.dto.response.CreateProfileEducationResponse;
import com.fpt.ibom.dto.response.CreateProfileLanguageResponse;
import com.fpt.ibom.dto.response.CreateProfileResponse;
import com.fpt.ibom.dto.response.CreateProfileSkillsResponse;
import com.fpt.ibom.dto.response.CreateProjectProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.CreateProjectResponse;
import com.fpt.ibom.dto.response.CreateProjectToolsResponse;
import com.fpt.ibom.dto.response.GetProfileResponse;
import com.fpt.ibom.dto.response.UpdateProfileCertificateResponse;
import com.fpt.ibom.dto.response.UpdateProfileEducationResponse;
import com.fpt.ibom.dto.response.UpdateProfileLanguageResponse;
import com.fpt.ibom.dto.response.UpdateProfileSkillsResponse;
import com.fpt.ibom.dto.response.UpdateProjectResponse;
import com.fpt.ibom.dto.response.ViewProfileResponse;
import com.fpt.ibom.entity.Profile;

public interface ProfileService {
    CreateProfileResponse createProfile(CreateProfileRequest createProfileRequest);

    List<GetProfileResponse> getProfilesByUserId(Long userId);

    ViewProfileResponse getProfileById(UUID id);

    void deleteProfile(UUID id);

    Profile updateAboutMe(UUID id, com.fpt.ibom.dto.request.UpdateAboutMeRequest request);

    // ================= EDUCATIONS =================
    CreateProfileEducationResponse createProfileEducation(UUID profileId, CreateProfileEducationRequest request);

    UpdateProfileEducationResponse updateProfileEducation(UUID profileId, Long id, UpdateProfileEducationRequest request);

    void deleteProfileEducation(UUID profileId, Long id);

    // ================= CERTIFICATES =================
    CreateProfileCertificateResponse createProfileCertificate(UUID profileId, CreateProfileCertificateRequest request);

    UpdateProfileCertificateResponse updateProfileCertificate(UUID profileId, Long id, UpdateProfileCertificateRequest request);

    void deleteProfileCertificate(UUID profileId, Long id);

    // ================= PROJECTS =================
    CreateProjectResponse createProject(UUID profileId, CreateProjectRequest request);

    UpdateProjectResponse updateProject(UUID profileId, Long projectId, UpdateProjectRequest request);

    void deleteProject(UUID profileId, Long projectId);

    CreateProjectProgrammingLanguagesResponse createProjectProgrammingLanguages(UUID profileId, Long projectId, CreateProjectProgrammingLanguagesRequest request);

    CreateProjectToolsResponse createProjectTools(UUID profileId, Long projectId, CreateProjectToolsRequest request);

    void deleteProjectTools (UUID profileId, Long projectId, Long toolsId);

    void deleteProjectProgrammingLanguages (UUID profileId, Long projectId, Long progLangId);

    // ================= LANGUAGES =================
    CreateProfileLanguageResponse createProfileLanguage(UUID profileId, CreateProfileLanguageRequest request);

    UpdateProfileLanguageResponse updateProfileLanguage(UUID profileId, Long langId, UpdateProfileLanguageRequest request);

    void deleteProfileLanguage(UUID profileId, Long langId);

    // ================= SKILLS =================
    CreateProfileSkillsResponse createProfileSkill(UUID profileId, CreateProfileSkillsRequest request);

    UpdateProfileSkillsResponse updateProfileSkill(UUID profileId, Long skillId, UpdateProfileSkillsRequest request);

    void deleteProfileSkill(UUID profileId, Long skillId);
}

