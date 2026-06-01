package com.fpt.ibom.service.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.response.CreateProfileResponse;
import com.fpt.ibom.dto.response.GetProfileResponse;
import com.fpt.ibom.entity.Profile;
import com.fpt.ibom.entity.User;
import com.fpt.ibom.repository.ProfileRepository;
import com.fpt.ibom.repository.UserRepository;
import com.fpt.ibom.service.interfaces.ProfileService;



@Service
public class ProfileServiceImpl implements ProfileService {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    public ProfileServiceImpl(UserRepository userRepository, ProfileRepository profileRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    @Override
    public Profile getProfileById(java.util.UUID id) {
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

        return profile;
    }

    @Override
    public Profile updateProfile(java.util.UUID id, com.fpt.ibom.dto.request.UpdateProfileRequest request) {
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

        // Trim and validate inputs according to requirements
        if (request.getFirstName() == null || request.getFirstName().trim().isEmpty()) {
            throw new IllegalArgumentException("Please enter First Name.");
        }
        if (request.getLastName() == null || request.getLastName().trim().isEmpty()) {
            throw new IllegalArgumentException("Please enter Last Name.");
        }
        if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
            throw new IllegalArgumentException("Please enter Job Title at FPT Software.");
        }
        if (request.getYearsOfExperience() == null || request.getYearsOfExperience() < 0) {
            throw new IllegalArgumentException("Years of Experience must be a non-negative number.");
        }
        if (request.getCharacteristicDescription() == null || request.getCharacteristicDescription().trim().isEmpty()) {
            throw new IllegalArgumentException("Please enter Personality/Characteristics.");
        }
        if (request.getTechnicalDescription() == null || request.getTechnicalDescription().trim().isEmpty()) {
            throw new IllegalArgumentException("Please enter Technical Summary.");
        }

        String firstName = request.getFirstName().trim();
        String lastName = request.getLastName().trim();
        String title = request.getTitle().trim();
        String characteristic = request.getCharacteristicDescription().trim();
        String technical = request.getTechnicalDescription().trim();

        if (firstName.length() > 100 || lastName.length() > 100 || title.length() > 100) {
            throw new IllegalArgumentException("Maximum 100 characters.");
        }
        if (characteristic.length() > 4000 || technical.length() > 4000) {
            throw new IllegalArgumentException("Maximum 4000 characters.");
        }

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
            return CreateProfileResponse.builder().message("Please enter Profile Name.").build();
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
}
