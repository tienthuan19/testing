package com.fpt.ibom.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.fpt.ibom.exception.BadRequestException;

import org.springframework.stereotype.Service;
import org.springframework.security.access.AccessDeniedException;
import com.fpt.ibom.dto.response.*;
import com.fpt.ibom.dto.request.CreateProfileEducationRequest;
import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.request.UpdateProfileEducationRequest;
import com.fpt.ibom.entity.Education;
import com.fpt.ibom.entity.Profile;
import com.fpt.ibom.entity.User;
import com.fpt.ibom.exception.ResourceNotFoundException;
import com.fpt.ibom.mapper.ProfileMapper;
import com.fpt.ibom.repository.ProfileRepository;
import com.fpt.ibom.repository.UserRepository;
import com.fpt.ibom.repository.EducationRepository;
import com.fpt.ibom.service.interfaces.ProfileService;

import jakarta.transaction.Transactional;
@Service
public class ProfileServiceImpl implements ProfileService {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final EducationRepository educationRepository;

    public ProfileServiceImpl(UserRepository userRepository, ProfileRepository profileRepository, EducationRepository educationRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.educationRepository = educationRepository;
    }

    @Override
    public ViewProfileResponse getProfileById(java.util.UUID id) {
        Profile profile = profileRepository.findById(id)
                .orElseThrow(() -> new java.util.NoSuchElementException("Profile not found"));

        var authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new org.springframework.security.access.AccessDeniedException("Not authenticated");
        }

        Object principal = authentication.getPrincipal();
        String username = null;
        if (principal instanceof org.springframework.security.core.userdetails.UserDetails userDetails) {
            username = userDetails.getUsername(); 
        } else if (principal != null) {
            username = principal.toString();
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        if (!profile.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("You do not have permission to access this profile");
        }

        return ProfileMapper.mapToResponse(profile);
    }

    @Override
    public Profile updateAboutMe(java.util.UUID id, com.fpt.ibom.dto.request.UpdateAboutMeRequest request) {
        Profile profile = profileRepository.findById(id)
                .orElseThrow(() -> new java.util.NoSuchElementException("Profile not found"));

        var authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new org.springframework.security.access.AccessDeniedException("Not authenticated");
        }

        Object principal = authentication.getPrincipal();
        String username = null;
        if (principal instanceof org.springframework.security.core.userdetails.UserDetails userDetails) {
            username = userDetails.getUsername();
        } else if (principal != null) {
            username = principal.toString();
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        if (!profile.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have permission to access this profile");
        }

        String firstName = request.getFirstName().trim();
        String lastName = request.getLastName().trim();
        String title = request.getTitle().trim();
        String characteristic = request.getCharacteristicDescription().trim();
        String technical = request.getTechnicalDescription().trim();

        //DTO Valid
        //Create generic exception
        //Logs
        
        profile.setFirstname(firstName);
        profile.setLastname(lastName);
        profile.setTitle(title);
        profile.setYearsOfExperience(request.getYearsOfExperience());
        profile.setCharacteristicDescription(characteristic);
        profile.setTechnicalDescription(technical);
        profile.setHasPreviewed(false);

        return profileRepository.save(profile);
    }

    @Override
    public CreateProfileResponse createProfile (CreateProfileRequest createProfileRequest){
        String profileName = createProfileRequest.getProfileName();
        if (profileName == null || profileName.isBlank()) {
            return CreateProfileResponse.builder()
                    .message("Please enter Profile Name.")
                    .build();
        }

        var authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication instanceof org.springframework.security.authentication.AnonymousAuthenticationToken) {
            return CreateProfileResponse.builder().message("Not Available").build();
        }
       

        String username = resolveUsername(authentication);
        if (username == null || username.isBlank()) {
            return CreateProfileResponse.builder().message("Please enter Profile Name.").build();
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("User not found for: " + username));

        if (profileRepository.countByUser(user) >= 5 && !Boolean.TRUE.equals(createProfileRequest.getConfirmCreation())) {
            return CreateProfileResponse.builder()
                    .message("You already have 5 profiles. Do you want to create another one?")
                    .build();
        }


        String trimmedName = profileName.trim();
        if (profileRepository.existsByUserAndProfilenameIgnoreCase(user, trimmedName)) {
            return CreateProfileResponse.builder()
                    .message("Profile name already exists.")
                    .build();
        }

        Profile profile = new Profile();
        profile.setUser(user);
        profile.setProfilename(trimmedName);
        profile.setFirstname(createProfileRequest.getFirstName() != null ? createProfileRequest.getFirstName().trim() : "");
        profile.setLastname(createProfileRequest.getLastName() != null ? createProfileRequest.getLastName().trim() : "");
        profile.setTitle(createProfileRequest.getTitle() != null ? createProfileRequest.getTitle().trim() : "");
        profile.setYearsOfExperience(createProfileRequest.getYoe());
        profile.setCharacteristicDescription(createProfileRequest.getCharacteristic() != null ? createProfileRequest.getCharacteristic().trim() : "");
        profile.setTechnicalDescription(createProfileRequest.getTechnical() != null ? createProfileRequest.getTechnical().trim() : "");
        profile.setProjects(new java.util.ArrayList<>());
        profile.setSkills(new java.util.ArrayList<>());
        profile.setLanguages(new java.util.ArrayList<>());
        profile.setEducations(new java.util.ArrayList<>());
        profile.setCertificates(new java.util.ArrayList<>());

        profile.setHasPreviewed(false);

        Profile saved = profileRepository.save(profile);

        return CreateProfileResponse.builder()
                .userProfile(saved)
                .message("Profile created successfully.")
                .build();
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

    @Override
    public List<GetProfileResponse> getProfilesByUserId(Long userId) {
        List<Profile> userProfilesList = profileRepository.findByUserId(userId);
        List<GetProfileResponse> getProfileResponses = new ArrayList<>();
        for (Profile profile : userProfilesList) {
            String summary = "This is a "+ profile.getTitle() + " profile with " + profile.getYearsOfExperience().toString() + " year(s) of experience";
            getProfileResponses.add(GetProfileResponse.builder()
                                                .profile(profile)
                                                .summary(summary)
                                                .build());    
        }
        return getProfileResponses;
    }

    @Override
    public CreateProfileEducationResponse createProfileEducation (UUID profileId, CreateProfileEducationRequest request){
        
        // 1. Validate profile exists
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        if (request.getIsCompleted() && request.getEndDate() == null) {
            throw new BadRequestException("End date is required when education is completed");
        }

        if (request.getEndDate() != null &&
            request.getEndDate().isBefore(request.getStartDate())) {
            throw new BadRequestException("End date must be after start date");
        }

        Education education = Education.builder()
                    .profile(profile)
                    .schoolName(request.getSchoolName())
                    .degree(request.getDegree())
                    .fieldOfStudy(request.getFieldOfStudy())
                    .isCompleted(request.getIsCompleted())
                    .startDate(request.getStartDate())
                    .endDate(request.getEndDate())
                    .build();

        educationRepository.save(education);

        return CreateProfileEducationResponse.builder()
                                            .id(education.getProfile().getId())
                                            .schoolName(education.getSchoolName())
                                            .degree(education.getDegree())
                                            .fieldOfStudy(education.getFieldOfStudy())
                                            .isCompleted(education.getIsCompleted())
                                            .startDate(education.getStartDate())
                                            .endDate(education.getEndDate())
                                            .build();
    }

    @Override
    @Transactional
    public UpdateProfileEducationResponse updateProfileEducation (UUID profileId, Long eduId, UpdateProfileEducationRequest request){
        
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        // 2. Validate education belongs to profile
        Education education = educationRepository.findById(eduId)
                .orElseThrow(() -> new ResourceNotFoundException("Education not found"));

        if (!education.getProfile().getId().equals(profileId)) {
            throw new BadRequestException("Education does not belong to this profile");
        }

        // 3. Business validation
        if (request.getIsCompleted() && request.getEndDate() == null) {
            throw new BadRequestException("End date is required when completed");
        }

        if (request.getEndDate() != null &&
            request.getEndDate().isBefore(request.getStartDate())) {
            throw new BadRequestException("End date must be after start date");
        }

        // 4. Update fields
        education.setSchoolName(request.getSchoolName());
        education.setDegree(request.getDegree());
        education.setFieldOfStudy(request.getFieldOfStudy());
        education.setIsCompleted(request.getIsCompleted());
        education.setStartDate(request.getStartDate());
        education.setEndDate(request.getEndDate());

        // 5. Save
        educationRepository.save(education);

        // 6. Map response
        return UpdateProfileEducationResponse.builder()
                .education(EducationResponse.builder()
                        .id(education.getProfile().getId())
                        .schoolname(education.getSchoolName())
                        .degree(education.getDegree())
                        .fieldOfStudy(education.getFieldOfStudy())
                        .isCompleted(education.getIsCompleted())
                        .startDate(education.getStartDate())
                        .endDate(education.getEndDate())
                        .build())
                .build();

        }
}
