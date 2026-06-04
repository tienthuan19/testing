package com.fpt.ibom.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fpt.ibom.dto.request.*;
import com.fpt.ibom.dto.response.*;

import com.fpt.ibom.dto.request.CreateProfileEducationRequest;
import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.request.UpdateAboutMeRequest;
import com.fpt.ibom.dto.response.CreateProfileEducationResponse;
import com.fpt.ibom.dto.response.CreateProfileResponse;
import com.fpt.ibom.dto.response.GetProfileResponse;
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

    // @DeleteMapping("/{id}")
    // public ResponseEntity<Object> deleteProfile(@PathVariable("id") UUID id) {
    //     try {
    //         profileService.deleteProfile(id);
    //         return ResponseEntity.ok().build();
    //     } catch (java.util.NoSuchElementException e) {
    //         return ResponseEntity.status(HttpStatus.NOT_FOUND).body(java.util.Map.of("message", "Profile not found"));
    //     } catch (AccessDeniedException e) {
    //         return ResponseEntity.status(HttpStatus.FORBIDDEN).body(java.util.Map.of("message", "You do not have permission to access this profile"));
    //     }
    // }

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

}
