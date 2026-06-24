package com.fpt.ibom.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fpt.ibom.dto.request.CreateProfileCertificateRequest;
import com.fpt.ibom.dto.request.CreateProfileEducationRequest;
import com.fpt.ibom.dto.request.CreateProfileLanguageRequest;
import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.request.CreateProfileSkillsRequest;
import com.fpt.ibom.dto.request.CreateProjectProgrammingLanguagesRequest;
import com.fpt.ibom.dto.request.CreateProjectRequest;
import com.fpt.ibom.dto.request.CreateProjectToolsRequest;
import com.fpt.ibom.dto.request.UpdateAboutMeRequest;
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
import com.fpt.ibom.entity.User;
import com.fpt.ibom.repository.UserRepository;
import com.fpt.ibom.service.interfaces.ProfileService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/profiles")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:8080"}, allowCredentials = "true")
@RequiredArgsConstructor
public class ProfileController {
    private final ProfileService profileService;
    private final UserRepository userRepository;


    @GetMapping("/me")
    public ResponseEntity<List<GetProfileResponse>> myProfiles() {
        var authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication instanceof org.springframework.security.authentication.AnonymousAuthenticationToken) {
            return ResponseEntity.ok(List.of());
        }

        String username = resolveUsername(authentication);
        User user = username == null ? null : userRepository.findByUsername(username).orElse(null);
        if (user == null) {
            return ResponseEntity.ok(List.of());
        }

        List<GetProfileResponse> profiles = profileService.getProfilesByUserId(user.getId());
        return ResponseEntity.ok(profiles);
    }

    private String resolveUsername(org.springframework.security.core.Authentication authentication) {
        Object principal = authentication.getPrincipal();
        if (principal instanceof org.springframework.security.core.userdetails.UserDetails userDetails) {
            return userDetails.getUsername();
        }
        if (principal instanceof String username) {
            if ("anonymousUser".equals(username)) {
                return null;
            }
            return username;
        }
        return null;
    }

    
    @PostMapping("")
    public ResponseEntity<CreateProfileResponse> createProfile(@RequestBody CreateProfileRequest request) {
        CreateProfileResponse response = profileService.createProfile(request);
        if (response.getUserProfile() != null) {
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        }

        if ("Please enter Profile Name.".equals(response.getMessage()) || "Profile name already exists.".equals(response.getMessage())) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> getProfileById(@PathVariable("id") UUID id) {
        try {
            ViewProfileResponse profile = profileService.getProfileById(id);
            return ResponseEntity.ok(profile);
        } catch (java.util.NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(java.util.Map.of("message", "Profile not found"));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(java.util.Map.of("message", "You do not have permission to access this profile"));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Object> updateAboutMe(@PathVariable("id") UUID id,
                                                @Valid @RequestBody UpdateAboutMeRequest request) {
        try {
            Profile updated = profileService.updateAboutMe(id, request);
            return ResponseEntity.ok(updated);
        } catch (java.util.NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(java.util.Map.of("message", "Profile not found"));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(java.util.Map.of("message", "You do not have permission to access this profile"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Object> deleteProfile(@PathVariable("id") UUID id) {
        try {
            profileService.deleteProfile(id);
            return ResponseEntity.ok().build();
        } catch (java.util.NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(java.util.Map.of("message", "Profile not found"));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(java.util.Map.of("message", "You do not have permission to access this profile"));
        }
    }

    @PostMapping("/{id}/educations")
    public ResponseEntity<CreateProfileEducationResponse> createProfileEducation (@PathVariable("id") UUID id, 
                                                                                  @Valid @RequestBody CreateProfileEducationRequest request){
        
    CreateProfileEducationResponse response = profileService.createProfileEducation(id, request);

    return ResponseEntity.status(HttpStatus.CREATED).body(response);
                                                                            
    }
    
    @PutMapping("/{id}/educations/{eduId}")
    public ResponseEntity<UpdateProfileEducationResponse> updateProfileEducation(
        @PathVariable UUID id,
        @PathVariable Long eduId,
        @Valid @RequestBody UpdateProfileEducationRequest request) {

        UpdateProfileEducationResponse response = profileService.updateProfileEducation(id, eduId, request);

    return ResponseEntity.status(HttpStatus.OK).body(response);
}
    @DeleteMapping("/{id}/educations/{eduId}")
    public ResponseEntity<Void> deleteProfileEducation(@PathVariable UUID id, @PathVariable Long eduId){
        profileService.deleteProfileEducation(id, eduId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/certificate")
    public ResponseEntity<CreateProfileCertificateResponse> createProfileCertificate(
        @PathVariable UUID id,
        @Valid @RequestBody CreateProfileCertificateRequest request){
        CreateProfileCertificateResponse response = profileService.createProfileCertificate(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}/certificate/{certId}")
    public ResponseEntity<UpdateProfileCertificateResponse> updateProfileCertificate(
        @PathVariable UUID id,
        @PathVariable Long certId,
        @Valid @RequestBody UpdateProfileCertificateRequest request) {

        UpdateProfileCertificateResponse response = profileService.updateProfileCertificate(id, certId, request);

        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @DeleteMapping("/{id}/certificate/{certId}")
    public ResponseEntity<Void> deleteProfileCertificate(
        @PathVariable UUID id,
        @PathVariable Long certId){
            profileService.deleteProfileCertificate(id, certId);
            return ResponseEntity.ok().build();
        }

    // ================= PROJECTS =================
    @PostMapping("/{id}/projects")
    public ResponseEntity<CreateProjectResponse> createProject(
            @PathVariable UUID id,
            @Valid @RequestBody CreateProjectRequest request) {
        var response = profileService.createProject(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}/projects/{projectId}")
    public ResponseEntity<UpdateProjectResponse> updateProject(
            @PathVariable UUID id,
            @PathVariable Long projectId,
            @Valid @RequestBody UpdateProjectRequest request) {
        var response = profileService.updateProject(id, projectId, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}/projects/{projectId}")
    public ResponseEntity<Void> deleteProject(
            @PathVariable UUID id,
            @PathVariable Long projectId) {
        profileService.deleteProject(id, projectId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/projects/{projectId}/tools")
    public ResponseEntity<CreateProjectToolsResponse> createProjectTools(
            @PathVariable UUID id,
            @PathVariable Long projectId,
            @Valid @RequestBody CreateProjectToolsRequest request){
        profileService.createProjectTools(id, projectId, request);
        return ResponseEntity.ok().build();
    } 
    @PostMapping("/{id}/projects/{projectId}/programminglanguages")
    public ResponseEntity<CreateProjectProgrammingLanguagesResponse> createProjectProgrammingLanguages(
            @PathVariable UUID id,
            @PathVariable Long projectId,
            @Valid @RequestBody CreateProjectProgrammingLanguagesRequest request){
        profileService.createProjectProgrammingLanguages(id, projectId, request);
        return ResponseEntity.ok().build();
    }
    
    @DeleteMapping("/{id}/projects/{projectId}/programminglanguages/{progLangId}")
    public ResponseEntity<Void> deleteProjectProgrammingLanguages(
            @PathVariable UUID id,
            @PathVariable Long projectId,
            @PathVariable Long progLangId){
        profileService.deleteProjectProgrammingLanguages(id, projectId, progLangId);
        return ResponseEntity.ok().build();    
    }

    @DeleteMapping("/{id}/projects/{projectId}/tools/{toolsId}")
    public ResponseEntity<Void> deleteProjectTools(
            @PathVariable UUID id,
            @PathVariable Long projectId,
            @PathVariable Long toolsId){
        profileService.deleteProjectProgrammingLanguages(id, projectId, toolsId);
        return ResponseEntity.ok().build();    
    }

    // ================= LANGUAGES =================
    @PostMapping("/{id}/languages")
    public ResponseEntity<CreateProfileLanguageResponse> createProfileLanguage(
            @PathVariable UUID id,
            @Valid @RequestBody CreateProfileLanguageRequest request) {
        var response = profileService.createProfileLanguage(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}/languages/{langId}")
    public ResponseEntity<UpdateProfileLanguageResponse> updateProfileLanguage(
            @PathVariable UUID id,
            @PathVariable Long langId,
            @Valid @RequestBody UpdateProfileLanguageRequest request) {
        var response = profileService.updateProfileLanguage(id, langId, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}/languages/{langId}")
    public ResponseEntity<Void> deleteProfileLanguage(
            @PathVariable UUID id,
            @PathVariable Long langId) {
        profileService.deleteProfileLanguage(id, langId);
        return ResponseEntity.ok().build();
    }

    // ================= SKILLS =================
    @PostMapping("/{id}/skills")
    public ResponseEntity<CreateProfileSkillsResponse> createProfileSkill(
            @PathVariable UUID id,
            @Valid @RequestBody CreateProfileSkillsRequest request) {
        var response = profileService.createProfileSkill(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}/skills/{skillId}")
    public ResponseEntity<UpdateProfileSkillsResponse> updateProfileSkill(
            @PathVariable UUID id,
            @PathVariable Long skillId,
            @Valid @RequestBody UpdateProfileSkillsRequest request) {
        var response = profileService.updateProfileSkill(id, skillId, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}/skills/{skillId}")
    public ResponseEntity<Void> deleteProfileSkill(
            @PathVariable UUID id,
            @PathVariable Long skillId) {
        profileService.deleteProfileSkill(id, skillId);
        return ResponseEntity.ok().build();
    }

}

