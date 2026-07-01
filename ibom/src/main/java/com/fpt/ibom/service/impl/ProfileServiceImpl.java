package com.fpt.ibom.service.impl;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.fpt.ibom.dto.request.CreateProfileCertificateRequest;
import com.fpt.ibom.dto.request.CreateProfileEducationRequest;
import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.request.CreateProjectProgrammingLanguagesRequest;
import com.fpt.ibom.dto.request.CreateProjectToolsRequest;
import com.fpt.ibom.dto.request.UpdateProfileCertificateRequest;
import com.fpt.ibom.dto.request.UpdateProfileEducationRequest;
import com.fpt.ibom.dto.response.CertificateResponse;
import com.fpt.ibom.dto.response.CreateProfileCertificateResponse;
import com.fpt.ibom.dto.response.CreateProfileEducationResponse;
import com.fpt.ibom.dto.response.CreateProfileResponse;
import com.fpt.ibom.dto.response.CreateProjectProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.CreateProjectToolsResponse;
import com.fpt.ibom.dto.response.EducationResponse;
import com.fpt.ibom.dto.response.GetProfileResponse;
import com.fpt.ibom.dto.response.ProjectProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.ProjectToolsResponse;
import com.fpt.ibom.dto.response.UpdateProfileCertificateResponse;
import com.fpt.ibom.dto.response.UpdateProfileEducationResponse;
import com.fpt.ibom.dto.response.ViewProfileResponse;
import com.fpt.ibom.entity.Certificate;
import com.fpt.ibom.entity.Education;
import com.fpt.ibom.entity.Profile;
import com.fpt.ibom.entity.Project;
import com.fpt.ibom.entity.ProjectProgrammingLanguages;
import com.fpt.ibom.entity.ProjectTools;
import com.fpt.ibom.entity.User;
import com.fpt.ibom.entity.master.ProgrammingLanguages;
import com.fpt.ibom.entity.master.Tools;
import com.fpt.ibom.exception.BadRequestException;
import com.fpt.ibom.exception.ResourceNotFoundException;
import com.fpt.ibom.mapper.ProfileMapper;
import com.fpt.ibom.repository.CertificateRepository;
import com.fpt.ibom.repository.EducationRepository;
import com.fpt.ibom.repository.MasterProgrammingLanguagesRepository;
import com.fpt.ibom.repository.MasterToolsRepository;
import com.fpt.ibom.repository.ProfileRepository;
import com.fpt.ibom.repository.ProjectProgrammingLanguagesRepository;
import com.fpt.ibom.repository.ProjectToolsRepository;
import com.fpt.ibom.repository.UserRepository;
import com.fpt.ibom.service.interfaces.ProfileService;

import jakarta.transaction.Transactional;
@Service
public class ProfileServiceImpl implements ProfileService {

    // ====== PROJECT / LANGUAGES / SKILLS CRUD ======

    private static final com.fpt.ibom.dto.response.CreateProjectResponse EMPTY_CREATE_PROJECT_RESPONSE = null;

    private final UserRepository userRepository;

    private final ProfileRepository profileRepository;
    private final EducationRepository educationRepository;
    private final CertificateRepository certificateRepository;

    private final com.fpt.ibom.repository.ProjectRepository projectRepository;
    private final com.fpt.ibom.repository.ProjectProgrammingLanguagesRepository projectProgrammingLanguagesRepository;
    private final com.fpt.ibom.repository.ProjectToolsRepository projectToolsRepository;
    private final com.fpt.ibom.repository.ProfileLanguageRepository profileLanguageRepository;
    private final com.fpt.ibom.repository.ProfileSkillsRepository profileSkillsRepository;

    private final com.fpt.ibom.repository.MasterLanguageRepository masterLanguageRepository;
    private final com.fpt.ibom.repository.MasterSkillsRepository masterSkillsRepository;
    private final com.fpt.ibom.repository.MasterToolsRepository masterToolsRepository;
    private final com.fpt.ibom.repository.MasterProgrammingLanguagesRepository masterProgrammingLanguagesRepository;
    
    

    public ProfileServiceImpl(
            UserRepository userRepository,
            ProfileRepository profileRepository,
            EducationRepository educationRepository,
            CertificateRepository certificateRepository,
            com.fpt.ibom.repository.ProjectRepository projectRepository,
            com.fpt.ibom.repository.ProfileLanguageRepository profileLanguageRepository,
            com.fpt.ibom.repository.ProfileSkillsRepository profileSkillsRepository,
            com.fpt.ibom.repository.MasterLanguageRepository masterLanguageRepository,
            com.fpt.ibom.repository.MasterSkillsRepository masterSkillsRepository,
            ProjectProgrammingLanguagesRepository projectProgrammingLanguagesRepository,
            ProjectToolsRepository projectToolsRepository,
            MasterToolsRepository masterToolsRepository,
            MasterProgrammingLanguagesRepository masterProgrammingLanguagesRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.educationRepository = educationRepository;
        this.certificateRepository = certificateRepository;
        this.projectRepository = projectRepository;
        this.profileLanguageRepository = profileLanguageRepository;
        this.profileSkillsRepository = profileSkillsRepository;
        this.masterLanguageRepository = masterLanguageRepository;
        this.masterSkillsRepository = masterSkillsRepository;
        this.masterProgrammingLanguagesRepository = masterProgrammingLanguagesRepository;
        this.masterToolsRepository = masterToolsRepository;
        this.projectProgrammingLanguagesRepository = projectProgrammingLanguagesRepository;
        this.projectToolsRepository = projectToolsRepository;
    }

    private boolean canAccessProfile(User currentUser, Profile profile){
        return profile.getUser().getId().equals(currentUser.getId())
                    || currentUser.getRole() == User.Role.ADMIN
                    || currentUser.getRole() == User.Role.MANAGER;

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

        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        
        if (!canAccessProfile(currentUser, profile)) {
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

        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        if (!canAccessProfile(currentUser, profile)) {
            throw new AccessDeniedException("You do not have permission to access this profile");
        }

        String firstName = request.getFirstName().trim();
        String lastName = request.getLastName().trim();
        String title = request.getTitle().trim();
        String characteristic = request.getCharacteristicDescription().trim();
        String technical = request.getTechnicalDescription().trim();
        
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
            return CreateProfileResponse.builder().message("User authentication failed.").build();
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
    @Transactional
    public void deleteProfile(UUID profileId){
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        profileRepository.delete(profile);
    }

    @Override
    public CreateProfileEducationResponse createProfileEducation (UUID profileId, CreateProfileEducationRequest request){
        
        // 1. Validate profile exists
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        if (request.getIsCompleted() == true && request.getEndDate() == null) {
            throw new BadRequestException("End date is required when education is completed");
        }
        //unit test for all exceptions and cases.
        
        if (request.getEndDate() != null &&
            request.getEndDate().isBefore(request.getStartDate())) {
            throw new BadRequestException("End date must be after start date");
        }

        if (request.getEndDate() != null && request.getEndDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("End date can not be in the future.");
        }
        if (request.getStartDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("Start date can not be in the future.");
        }
        if (request.getEndDate() != null && request.getEndDate().isBefore(LocalDate.now().minusYears(100))) {
            throw new BadRequestException("End date can not be too far in the past.");
        }
        if (request.getStartDate().isBefore(LocalDate.now().minusYears(100))) {
            throw new BadRequestException("Start date can not be too far in the past.");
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
        profile.setHasPreviewed(false);
        educationRepository.save(education);
        profileRepository.save(profile);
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
        if (request.getEndDate() != null && request.getEndDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("End date can not be in the future.");
        }
        if (request.getStartDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("Start date can not be in the future.");
        }
        if (request.getEndDate() != null && request.getEndDate().isBefore(LocalDate.now().minusYears(100))) {
            throw new BadRequestException("End date can not be too far in the past.");
        }
        if (request.getStartDate().isBefore(LocalDate.now().minusYears(100))) {
            throw new BadRequestException("Start date can not be too far in the past.");
        }
        
        // 4. Update fields
        education.setSchoolName(request.getSchoolName());
        education.setDegree(request.getDegree());
        education.setFieldOfStudy(request.getFieldOfStudy());
        education.setIsCompleted(request.getIsCompleted());
        education.setStartDate(request.getStartDate());
        education.setEndDate(request.getEndDate());
        profile.setHasPreviewed(false);
        // 5. Save
        educationRepository.save(education);
        profileRepository.save(profile);

        // 6. Map response
        return UpdateProfileEducationResponse.builder()
                .education(EducationResponse.builder()
                        .eduId(education.getId())
                        .schoolname(education.getSchoolName())
                        .degree(education.getDegree())
                        .fieldOfStudy(education.getFieldOfStudy())
                        .isCompleted(education.getIsCompleted())
                        .startDate(education.getStartDate())
                        .endDate(education.getEndDate())
                        .build())
                .build();
    }




    @Override
    public void deleteProfileEducation(UUID profileId, Long id){
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        Education education = educationRepository.findByProfileIdAndId(profileId, id)
                    .orElseThrow(() -> new ResourceNotFoundException("Education not found"));
        profile.setHasPreviewed(false);

        profileRepository.save(profile);
        educationRepository.delete(education);
        }
    
    @Override
    public CreateProfileCertificateResponse createProfileCertificate(UUID profileId, CreateProfileCertificateRequest request){
        // 1. Validate profile exists
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        if (request.getIssueDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("Date can not be in the future");
        }
        else if (request.getIssueDate().isBefore(LocalDate.now().minusYears(100))){
            throw new BadRequestException("Date can not be too far in the past");
        }
        
        Certificate cert = Certificate.builder()
                    .profile(profile)
                    .name(request.getName())
                    .dateObtained(request.getIssueDate())
                    .build();
        profile.setHasPreviewed(false);
        certificateRepository.save(cert);
        profileRepository.save(profile);

        return CreateProfileCertificateResponse.builder()
                                    .name(request.getName())
                                    .dateObtained(request.getIssueDate())
                                    .build();
    }

    @Override
    @Transactional
    public UpdateProfileCertificateResponse updateProfileCertificate(UUID profileId, Long id, UpdateProfileCertificateRequest request){
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        Certificate cert = certificateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found"));

        if (!cert.getProfile().getId().equals(profileId)) {
            throw new BadRequestException("Certificate does not belong to this profile");
        }
        
        if (request.getIssueDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("Issue date can not be in the future");
        }
        else if (request.getIssueDate().isBefore(LocalDate.now().minusYears(100))){
            throw new BadRequestException("Date can not be too far in the past");
        }
        profile.setHasPreviewed(false);
        cert.setName(request.getName());
        cert.setDateObtained(request.getIssueDate());
        
        profileRepository.save(profile);
        certificateRepository.save(cert);

        return UpdateProfileCertificateResponse.builder()
                    .cert(
                        CertificateResponse.builder()
                        .certID(cert.getId())
                        .name(request.getName())
                        .issueDate(request.getIssueDate())
                    .build())
                .build();
    }
    @Override
    public void deleteProfileCertificate(UUID profileId, Long id){
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        Certificate cert = certificateRepository.findByProfileIdAndId(profileId, id)
                    .orElseThrow(() -> new ResourceNotFoundException("Education not found"));
        
                    profile.setHasPreviewed(false);
        profileRepository.save(profile);
        certificateRepository.delete(cert);
        }

    // ================= PROJECTS =================
    @Override
    @Transactional
    public com.fpt.ibom.dto.response.CreateProjectResponse createProject(UUID profileId, com.fpt.ibom.dto.request.CreateProjectRequest request) {
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        if (request.getEndDate() != null && request.getEndDate().isBefore(request.getStartDate())) {
            throw new BadRequestException("End date must be after start date.");
        }
        if (request.getEndDate() != null && request.getEndDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("End date can not be in the future.");
        }
        if (request.getStartDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("Start date can not be in the future.");
        }
        if (request.getEndDate() != null && request.getEndDate().isBefore(LocalDate.now().minusYears(100))) {
            throw new BadRequestException("End date can not be too far in the past.");
        }
        if (request.getStartDate().isBefore(LocalDate.now().minusYears(100))) {
            throw new BadRequestException("Start date can not be too far in the past.");
        }
    
        profile.setHasPreviewed(false);
        com.fpt.ibom.entity.Project project = new com.fpt.ibom.entity.Project();
        project.setProfile(profile);
        project.setName(request.getName());
        project.setDescription(request.getDescription());
        project.setIsCompleted(request.getIsCompleted());
        project.setStartDate(request.getStartDate());
        project.setEndDate(request.getEndDate());
        project.setPosition(request.getPosition());
        project.setTeamSize(request.getTeamSize());
        project.setResponsibilities(request.getResponsibilities());
        project.setTools(new java.util.ArrayList<>());
        project.setProgrammingLanguages(new java.util.ArrayList<>());
        projectRepository.save(project);
        profileRepository.save(profile);
        return com.fpt.ibom.dto.response.CreateProjectResponse.builder()
                .projectId(project.getId())
                .profileId(profile.getId())
                .name(project.getName())
                .description(project.getDescription())
                .isCompleted(project.getIsCompleted())
                .startDate(project.getStartDate())
                .endDate(project.getEndDate())
                .position(project.getPosition())
                .teamSize(project.getTeamSize())
                .responsibilities(project.getResponsibilities())
                .projectTools(project.getTools().stream()
                                .map(tool -> ProjectToolsResponse.builder()
                                            .id(tool.getTools().getId())
                                            .name(tool.getTools().getName())
                                            .build())
                                    .toList())
                .projectProgrammingLanguages(project.getProgrammingLanguages().stream()
                                .map(progLang -> ProjectProgrammingLanguagesResponse.builder()
                                                .id(progLang.getProgrammingLanguages().getId())
                                                .name(progLang.getProgrammingLanguages().getName())
                                                .build())
                                    .toList())
                .build();
    }


    @Override
    @Transactional
    public com.fpt.ibom.dto.response.UpdateProjectResponse updateProject(UUID profileId, Long projectId,
            com.fpt.ibom.dto.request.UpdateProjectRequest request) {
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        com.fpt.ibom.entity.Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        if (!project.getProfile().getId().equals(profileId)) {
            throw new BadRequestException("Project does not belong to this profile");
        }

        if (request.getStartDate() != null && request.getEndDate() != null && request.getEndDate().isBefore(request.getStartDate())) {
            throw new BadRequestException("End date must be after start date");
        }
        if (request.getEndDate() != null && request.getEndDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("End date can not be in the future.");
        }
        if (request.getStartDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("Start date can not be in the future.");
        }
        if (request.getEndDate() != null && request.getEndDate().isBefore(LocalDate.now().minusYears(100))) {
            throw new BadRequestException("End date can not be too far in the past.");
        }
        if (request.getStartDate().isBefore(LocalDate.now().minusYears(100))) {
            throw new BadRequestException("Start date can not be too far in the past.");
        }
        if (request.getDescription() != null)
            project.setDescription(request.getDescription());
        if (request.getIsCompleted() != null)
            project.setIsCompleted(request.getIsCompleted());
        if (request.getStartDate() != null)
            project.setStartDate(request.getStartDate());
        if (request.getEndDate() != null)
            project.setEndDate(request.getEndDate());
        if (request.getPosition() != null)
            project.setPosition(request.getPosition());
        if (request.getTeamSize() != null)
            project.setTeamSize(request.getTeamSize());
        if (request.getResponsibilities() != null)
            project.setResponsibilities(request.getResponsibilities());
        profile.setHasPreviewed(false);
        profileRepository.save(profile);
        projectRepository.save(project);

        return com.fpt.ibom.dto.response.UpdateProjectResponse.builder()
                .projectId(project.getId())
                .profileId(profileId)
                .description(project.getDescription())
                .isCompleted(project.getIsCompleted())
                .startDate(project.getStartDate())
                .endDate(project.getEndDate())
                .position(project.getPosition())
                .teamSize(project.getTeamSize())
                .responsibilities(project.getResponsibilities())
                .build();
    }

    @Override
    @Transactional
    public void deleteProjectTools (UUID profileId, Long projectId, Long toolsId){
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        ProjectTools pt = projectToolsRepository.findById(toolsId)
            .orElseThrow(() -> new ResourceNotFoundException("ProjectTools not found"));

        if (!pt.getProject().getId().equals(projectId)) {
            throw new IllegalArgumentException("Tool does not belong to this project");
        }

        if (!pt.getProject().getProfile().getId().equals(profileId)) {
            throw new IllegalArgumentException("You do not have permission to delete this tool");
        }
        profile.setHasPreviewed(false);
        profileRepository.save(profile);
        projectToolsRepository.delete(pt);

    }

    @Override
    public void deleteProjectProgrammingLanguages (UUID profileId, Long projectId, Long progLangId){
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        ProjectProgrammingLanguages ppl = projectProgrammingLanguagesRepository.findById(progLangId)
                .orElseThrow(() -> new ResourceNotFoundException("Programming language not found"));

        profile.setHasPreviewed(false);
        if (!ppl.getProject().getId().equals(projectId)) {
            throw new IllegalArgumentException("This language does not belong to this project");
        }

        if (!ppl.getProject().getProfile().getId().equals(profileId)) {
            throw new IllegalArgumentException("Permission denied");
        }
        profile.setHasPreviewed(false);
        profileRepository.save(profile);
        projectProgrammingLanguagesRepository.delete(ppl);
    }

    @Override
    public CreateProjectProgrammingLanguagesResponse createProjectProgrammingLanguages(UUID profileId, Long projectId, CreateProjectProgrammingLanguagesRequest request){
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        
        if (!project.getProfile().getId().equals(profileId)){
            throw new BadRequestException("Project does not belong to profile");
        }
        ProgrammingLanguages programmingLanguage = masterProgrammingLanguagesRepository
                .findById(request.getProgrammingLanguagesId())
                .orElseThrow(() -> new ResourceNotFoundException("Programming language not found"));

        
        boolean exists = projectProgrammingLanguagesRepository
            .existsByProjectIdAndProgrammingLanguagesId(projectId, request.getProgrammingLanguagesId());

        if (exists) {
            throw new BadRequestException("Programming language already added to project");
        }
        
    
        ProjectProgrammingLanguages entity = ProjectProgrammingLanguages.builder()
            .project(project)
            .programmingLanguages(programmingLanguage)
            .build();
        profile.setHasPreviewed(false);
        profileRepository.save(profile);
        projectProgrammingLanguagesRepository.save(entity);
        
        return CreateProjectProgrammingLanguagesResponse.builder()
            .projectId(projectId)
            .programmingLanguagesId(programmingLanguage.getId())
            .programmingLanguagesName(programmingLanguage.getName())
            .build();

    }

    
    @Override
    public CreateProjectToolsResponse createProjectTools(
            UUID profileId,
            Long projectId,
            CreateProjectToolsRequest request) {
        // 1. Validate profile
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        // 2. Validate project
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        // 3. Check project belongs to profile (IMPORTANT)
        if (!project.getProfile().getId().equals(profileId)) {
            throw new BadRequestException("Project does not belong to profile");
        }

        // 4. Validate tool
        Tools tool = masterToolsRepository.findById(request.getToolsId())
                .orElseThrow(() -> new ResourceNotFoundException("Tools not found"));

        // 5. Check duplicate
        boolean exists = projectToolsRepository
                .existsByProjectIdAndToolsId(projectId, request.getToolsId());

        if (exists) {
            throw new BadRequestException("Tools already added to project");
        }

        // 6. Create mapping entity
        profile.setHasPreviewed(false);
        ProjectTools entity = ProjectTools.builder()
                .project(project)
                .tools(tool)
                .build();
        profileRepository.save(profile);
        projectToolsRepository.save(entity);

        // 7. Return response
        return CreateProjectToolsResponse.builder()
                .projectId(projectId)
                .toolsId(tool.getId())
                .toolsName(tool.getName())
                .build();
        }



    @Override
    @Transactional
    public void deleteProject(UUID profileId, Long projectId) {
        com.fpt.ibom.entity.Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        if (!project.getProfile().getId().equals(profileId)) {
            throw new BadRequestException("Project does not belong to this profile");
        }
        profile.setHasPreviewed(false);
        profileRepository.save(profile);
        projectRepository.delete(project);
    }

    // ================= LANGUAGES =================
    @Override
    @Transactional
    public com.fpt.ibom.dto.response.CreateProfileLanguageResponse createProfileLanguage(UUID profileId,
            com.fpt.ibom.dto.request.CreateProfileLanguageRequest request) {
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        com.fpt.ibom.entity.master.MasterLanguage language = masterLanguageRepository.findById(request.getLanguageId())
                .orElseThrow(() -> new ResourceNotFoundException("Language not found"));

        com.fpt.ibom.entity.ProfileLanguage pl = new com.fpt.ibom.entity.ProfileLanguage();
        pl.setProfile(profile);
        pl.setLanguage(language);
        pl.setLevel(request.getLevel());
        profile.setHasPreviewed(false);
        profileLanguageRepository.save(pl);
        profileRepository.save(profile);
        return com.fpt.ibom.dto.response.CreateProfileLanguageResponse.builder()
                .profileLanguageId(pl.getId())
                .langId(pl.getLanguage().getId())
                .level(pl.getLevel().name())
                .build();
    }

    @Override
    @Transactional
    public com.fpt.ibom.dto.response.UpdateProfileLanguageResponse updateProfileLanguage(UUID profileId, Long profileLangId,
            com.fpt.ibom.dto.request.UpdateProfileLanguageRequest request) {
        com.fpt.ibom.entity.ProfileLanguage pl = profileLanguageRepository.findById(profileLangId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile language not found"));
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        if (!pl.getProfile().getId().equals(profileId)) {
            throw new BadRequestException("Language does not belong to this profile");
        }
        com.fpt.ibom.entity.master.MasterLanguage language = masterLanguageRepository.findById(request.getLanguageId())
                .orElseThrow(() -> new ResourceNotFoundException("Language not found"));
            
        profile.setHasPreviewed(false);
        pl.setLanguage(language);
        pl.setLevel(request.getLevel());
        profileLanguageRepository.save(pl);
        profileRepository.save(profile);
        return com.fpt.ibom.dto.response.UpdateProfileLanguageResponse.builder()
                .profileLangId(profileLangId)
                .langId(pl.getLanguage().getId())
                .langName(pl.getLanguage().getName())
                .level(pl.getLevel().name())
                .build();
    }

    @Override
    @Transactional
    public void deleteProfileLanguage(UUID profileId, Long langId) {
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        com.fpt.ibom.entity.ProfileLanguage pl = profileLanguageRepository.findById(langId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile language not found"));

        if (!pl.getProfile().getId().equals(profileId)) {
            throw new BadRequestException("Language does not belong to this profile");
        }
        profile.setHasPreviewed(false);
        profileLanguageRepository.delete(pl);
        profileRepository.save(profile);
    }

    // ================= SKILLS =================
    @Override
    @Transactional
    public com.fpt.ibom.dto.response.CreateProfileSkillsResponse createProfileSkill(UUID profileId,
            com.fpt.ibom.dto.request.CreateProfileSkillsRequest request) {
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        com.fpt.ibom.entity.master.MasterSkills skill = masterSkillsRepository.findById(request.getSkillId())
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));

        com.fpt.ibom.entity.ProfileSkills ps = new com.fpt.ibom.entity.ProfileSkills();
        ps.setProfile(profile);
        ps.setSkill(skill);
        ps.setExperienceYears(request.getExperienceYears());
        ps.setLastUsed(request.getLastUsed());
        profile.setHasPreviewed(false);
        profileSkillsRepository.save(ps);
        profileRepository.save(profile);

        return com.fpt.ibom.dto.response.CreateProfileSkillsResponse.builder()
                .profileSkillId(ps.getId())
                .skillId(ps.getSkill().getId())
                .skillName(ps.getSkill().getName())
                .experienceYears(ps.getExperienceYears())
                .lastUsed(ps.getLastUsed())
                .build();
    }

    @Override
    @Transactional
    public com.fpt.ibom.dto.response.UpdateProfileSkillsResponse updateProfileSkill(UUID profileId, Long profileSkillId,
            com.fpt.ibom.dto.request.UpdateProfileSkillsRequest request) {


        if (request.getSkillId() == null) {
            throw new BadRequestException("skillId is required");
        }

        com.fpt.ibom.entity.ProfileSkills ps = profileSkillsRepository.findById(profileSkillId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile skill not found"));

        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));

        // validate ownership
        if (ps.getProfile() == null || ps.getProfile().getId() == null || !ps.getProfile().getId().equals(profileId)) {
            throw new BadRequestException("Skill does not belong to this profile");
        }

        // fetch and update relationship FK
        com.fpt.ibom.entity.master.MasterSkills newSkill = masterSkillsRepository.findById(request.getSkillId())
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));

        profile.setHasPreviewed(false);

        ps.setSkill(newSkill);
        ps.setExperienceYears(request.getExperienceYears());
        ps.setLastUsed(request.getLastUsed());
        profileSkillsRepository.save(ps);
        profileRepository.save(profile);

        return com.fpt.ibom.dto.response.UpdateProfileSkillsResponse.builder()
                .profileSkillId(ps.getId())
                .skillId(ps.getSkill().getId())
                .skillName(ps.getSkill().getName())
                .experienceYears(ps.getExperienceYears())
                .lastUsed(ps.getLastUsed())
                .build();
    }


    @Override
    @Transactional
    public void deleteProfileSkill(UUID profileId, Long skillId) {
        com.fpt.ibom.entity.ProfileSkills ps = profileSkillsRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile skill not found"));
        Profile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
        if (!ps.getProfile().getId().equals(profileId)) {
            throw new BadRequestException("Skill does not belong to this profile");
        }
        profile.setHasPreviewed(false);
        profileRepository.save(profile);
        profileSkillsRepository.delete(ps);
    }
}


