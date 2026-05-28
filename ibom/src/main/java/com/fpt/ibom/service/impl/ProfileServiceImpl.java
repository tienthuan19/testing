package com.fpt.ibom.service.impl;

import com.fpt.ibom.service.interfaces.ProfileService;

import org.springframework.stereotype.Service;

import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.response.CreateProfileResponse;
import com.fpt.ibom.entity.Profile;
import com.fpt.ibom.entity.User;
import com.fpt.ibom.repository.ProfileRepository;
import com.fpt.ibom.repository.UserRepository;


@Service
public class ProfileServiceImpl implements ProfileService {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    public ProfileServiceImpl(UserRepository userRepository, ProfileRepository profileRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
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
        if (authentication == null || !authentication.isAuthenticated()) {
            return CreateProfileResponse.builder().message("Please enter Profile Name.").build();
        }

        Object principal = authentication.getPrincipal();
        String username = principal instanceof org.springframework.security.core.userdetails.UserDetails userDetails
                ? userDetails.getUsername()
                : (principal == null ? null : principal.toString());

        // We rely on the JWT provider claim "userId" when the request is authenticated.
        // Since the JwtAuthFilter sets a UserDetails principal, we can load the user by username.
        // For this codebase, UserRepository can be extended to find by username.
        // NOTE: If you want to use the token claim directly, expose it via JwtTokenProvider.
        // Here we implement via username lookup.

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        // AC2: if user already has 5+ profiles, return warning dialog payload.
        if (profileRepository.countByUser(user) >= 5) {
            return CreateProfileResponse.builder()
                    .message("You already have 5 profiles. Do you want to create another one?")
                    .build();
        }

        // AC1: duplicate check (case-insensitive) for the current user.
        if (profileRepository.existsByUserAndProfilenameIgnoreCase(user, profileName)) {
            return CreateProfileResponse.builder()
                    .message("Profile name already exists.")
                    .build();
        }

        Profile profile = new Profile();
        profile.setUser(user);
        profile.setProfilename(profileName);
        profile.setFirstname(createProfileRequest.getFirstName());
        profile.setLastname(createProfileRequest.getLastName());
        // According to AC1, sections must be empty; these lists must be initialized.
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
}
