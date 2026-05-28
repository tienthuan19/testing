package com.fpt.ibom.service.impl;

import org.springframework.stereotype.Service;

import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.response.CreateProfileResponse;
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

        

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        // AC2: if user already has 5+ profiles, return warning dialog payload.
        if (profileRepository.countByUser(user) >= 5) {
            return CreateProfileResponse.builder()
                    .message("You already have 5 profiles. Do you want to create another one?")
                    .build();
        }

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

    // @Override
    // @Transactional
    // public CopyProfileResponse copyProfile (UUID sourceProfileId, String newProfileName, Long currentUserId){
    //    Profile source = profileRepository.findById(sourceProfileId)
    //         .orElseThrow(() -> new RuntimeException("Profile not found"));
        
    //     if (profileRepository.existsByProfileNameIgnoreCaseAndOwnerId(newProfileName, currentUserId)) {
    //                 throw new RuntimeException("Profile name already exists.");
    //         }
        
    //     if (!source.getUser().getId().equals(currentUserId)) {
    //         throw new AccessDeniedException("You are not allowed to copy this profile.");
    //     }
        
    //     Profile newProfile = new Profile();
    //     newProfile.setProfilename(newProfileName);
    //     newProfile.setUser(currentUserId);
    //     newProfile.setHasPreviewed(false);
    //     newProfile.setCreatedDate(LocalDateTime.now());
    //     newProfile.setUpdatedDate(LocalDateTime.now());

}
