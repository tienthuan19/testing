package com.fpt.ibom.service.impl;


import java.time.LocalDateTime;
import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import com.fpt.ibom.dto.request.*;
import com.fpt.ibom.dto.response.*;
import com.fpt.ibom.dto.request.CreateMasterFileFormatRequest;
import com.fpt.ibom.dto.request.CreateMasterLanguageRequest;
import com.fpt.ibom.dto.request.CreateMasterProgrammingLanguagesRequest;
import com.fpt.ibom.dto.request.CreateMasterSenioritiesRequest;
import com.fpt.ibom.dto.request.CreateMasterSkillsRequest;
import com.fpt.ibom.dto.request.CreateMasterToolsRequest;
import com.fpt.ibom.dto.request.UpdateMasterLanguageRequest;
import com.fpt.ibom.dto.request.UpdateMasterProgrammingLanguagesRequest;
import com.fpt.ibom.dto.request.UpdateMasterSkillsRequest;
import com.fpt.ibom.dto.request.UpdateMasterToolsRequest;
import com.fpt.ibom.dto.response.CreateMasterFileFormatResponse;
import com.fpt.ibom.dto.response.CreateMasterLanguageResponse;
import com.fpt.ibom.dto.response.CreateMasterProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.CreateMasterSenioritiesResponse;
import com.fpt.ibom.dto.response.CreateMasterSkillsResponse;
import com.fpt.ibom.dto.response.CreateMasterToolsResponse;
import com.fpt.ibom.dto.response.GetMasterLanguageResponse;
import com.fpt.ibom.dto.response.GetMasterProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.GetMasterSkillsResponse;
import com.fpt.ibom.dto.response.GetMasterToolsResponse;
import com.fpt.ibom.dto.response.UpdateMasterLanguageResponse;
import com.fpt.ibom.dto.response.UpdateMasterProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.UpdateMasterSkillsResponse;
import com.fpt.ibom.dto.response.UpdateMasterToolsResponse;
import com.fpt.ibom.repository.MasterLanguageRepository;
import com.fpt.ibom.repository.MasterProgrammingLanguagesRepository;
import com.fpt.ibom.repository.MasterSenioritiesRepository;
import com.fpt.ibom.repository.MasterSkillsRepository;
import com.fpt.ibom.repository.MasterToolsRepository;
import com.fpt.ibom.repository.*;
import com.fpt.ibom.service.interfaces.MasterDataService;
import com.fpt.ibom.entity.master.*;
import com.fpt.ibom.exception.*;
import com.fpt.ibom.repository.MasterFileFormatsRepository;

import jakarta.transaction.Transactional;
@Service
public class MasterDataServiceImpl implements MasterDataService {

    private final MasterLanguageRepository masterLanguageRepository;   
    private final MasterSkillsRepository masterSkillsRepository;
    private final MasterToolsRepository masterToolsRepository;
    private final MasterProgrammingLanguagesRepository masterProgrammingLanguagesRepository;
    private final MasterSenioritiesRepository masterSenioritiesRepository;
    private final MasterFileFormatsRepository masterFileFormatsRepository;
    public MasterDataServiceImpl(
                                MasterLanguageRepository masterLanguageRepository,
                                MasterSkillsRepository masterSkillsRepository,
                                MasterToolsRepository masterToolsRepository,
                                MasterProgrammingLanguagesRepository masterProgrammingLanguagesRepository,
                                MasterSenioritiesRepository masterSenioritiesRepository,
                                MasterFileFormatsRepository masterFileFormatsRepository) {

        this.masterLanguageRepository = masterLanguageRepository;
        this.masterSkillsRepository = masterSkillsRepository;
        this.masterToolsRepository = masterToolsRepository;
        this.masterProgrammingLanguagesRepository = masterProgrammingLanguagesRepository;
        this.masterSenioritiesRepository = masterSenioritiesRepository;
        this.masterFileFormatsRepository = masterFileFormatsRepository;
    }

    @Override
    public CreateMasterSkillsResponse createMasterSkills(CreateMasterSkillsRequest request){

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

        MasterSkills masterSkills = new MasterSkills(); 
        masterSkills.setName(request.getName());
        masterSkills.setCreatedBy(username);
        masterSkills.setCreatedAt(LocalDateTime.now());
        masterSkills.setUpdatedAt(LocalDateTime.now());

        masterSkillsRepository.save(masterSkills);
        return CreateMasterSkillsResponse.builder()
                .masterSkills(masterSkills)
                .build();
    }

    @Override
    public CreateMasterLanguageResponse createMasterLanguages(CreateMasterLanguageRequest request){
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

        MasterLanguage masterLanguage = new MasterLanguage(); 
        masterLanguage.setName(request.getName());
        masterLanguage.setCreatedBy(username);
        masterLanguage.setCreatedAt(LocalDateTime.now());
        masterLanguage.setUpdatedAt(LocalDateTime.now());

        masterLanguageRepository.save(masterLanguage);
        return CreateMasterLanguageResponse.builder()
                .masterLanguage(masterLanguage)
                .build();
    }

    @Override
    public List<GetMasterSkillsResponse> searchSkills(String search) {
        List<MasterSkills> skills;

        if (search == null || search.isBlank()) {
            skills = masterSkillsRepository.findAll();
        } else {
            skills = masterSkillsRepository.findByNameContainingIgnoreCase(search);
        }

        return skills.stream()
                .map(
                    skill -> GetMasterSkillsResponse.builder()
                                .id(skill.getId())
                                .name(skill.getName())
                                .createdBy(skill.getCreatedBy())
                                .createdAt(skill.getCreatedAt())
                                .updatedAt(skill.getUpdatedAt())
                                .build()
                )
                .toList();
    }


    @Override
    public List<GetMasterLanguageResponse> searchLanguages(String search) {
        List<MasterLanguage> languages;

        if (search == null || search.isBlank()) {
            languages = masterLanguageRepository.findAll();
        } else {
            languages = masterLanguageRepository.findByNameContainingIgnoreCase(search);
        }

        return languages.stream()
                .map(
                    language -> GetMasterLanguageResponse.builder()
                                .id(language.getId())
                                .name(language.getName())
                                .createdBy(language.getCreatedBy())
                                .createdAt(language.getCreatedAt())
                                .updatedAt(language.getUpdatedAt())
                                .build()
                )
                .toList();
    }
    @Override
    public  UpdateMasterSkillsResponse updateMasterSkills(Long id, UpdateMasterSkillsRequest request) {

    MasterSkills skill = masterSkillsRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Skill not found"));

    skill.setName(request.getName().trim());

    MasterSkills updated = masterSkillsRepository.save(skill);

    return UpdateMasterSkillsResponse.builder()
            .id(updated.getId())
            .name(updated.getName())
            .createdBy(updated.getCreatedBy())
            .createdAt(updated.getCreatedAt())
            .updatedAt(LocalDateTime.now())
            .build();

    }
    @Override
    public UpdateMasterLanguageResponse updateMasterLanguages(Long id, UpdateMasterLanguageRequest request){
        
    MasterLanguage language = masterLanguageRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Language not found"));

    language.setName(request.getName().trim());

    MasterLanguage updated = masterLanguageRepository.save(language);

    return UpdateMasterLanguageResponse.builder()
            .id(updated.getId())
            .name(updated.getName())
            .createdBy(updated.getCreatedBy())
            .createdAt(updated.getCreatedAt())
            .build();
    }

    @Override
    @Transactional
    public void deleteMasterSkills(Long id){ 
        MasterSkills skill = masterSkillsRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Skill not found with id: " + id));

        try {
            masterSkillsRepository.delete(skill);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("Cannot delete skill because it is being used");
            }
        }

    @Override
    @Transactional
    public void deleteMasterLanguages(Long id){
        MasterLanguage language = masterLanguageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Language not found with id: " + id));

        try {
            masterLanguageRepository.delete(language);
        } catch (DataIntegrityViolationException ex) {
            // Happens when FK is referenced (e.g., profile_languages table)
            throw new ConflictException("Cannot delete language because it is being used");
            }
        }
    
    @Override
    public CreateMasterToolsResponse createMasterTools(CreateMasterToolsRequest request){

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

        Tools tools = new Tools(); 
        tools.setName(request.getName());
        tools.setCreatedBy(username);
        tools.setCreatedAt(LocalDateTime.now());
        tools.setUpdatedAt(LocalDateTime.now());
        
        masterToolsRepository.save(tools);
        return CreateMasterToolsResponse.builder()
                .Tools(tools)
                .build();
    }

     @Override
    public List<GetMasterToolsResponse> searchTools(String search) {
        List<Tools> tools;

        if (search == null || search.isBlank()) {
            tools = masterToolsRepository.findAll();
        } else {
            tools = masterToolsRepository.findByNameContainingIgnoreCase(search);
        }

        return tools.stream()
                .map(
                    tool -> GetMasterToolsResponse.builder()
                                .id(tool.getId())
                                .name(tool.getName())
                                .createdBy(tool.getCreatedBy())
                                .createdAt(tool.getCreatedAt())
                                .updatedAt(tool.getUpdatedAt())
                                .build()
                )
                .toList();
    }

    @Override
    public  UpdateMasterToolsResponse updateMasterTools(Long id, UpdateMasterToolsRequest request) {

    Tools tools = masterToolsRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Skill not found"));

    tools.setName(request.getName().trim());

    Tools updated = masterToolsRepository.save(tools);

    return UpdateMasterToolsResponse.builder()
            .id(updated.getId())
            .name(updated.getName())
            .createdBy(updated.getCreatedBy())
            .createdAt(updated.getCreatedAt())
            .updatedAt(LocalDateTime.now())
            .build();

    }

    @Override
    @Transactional
    public void deleteMasterTools(Long id){ 
        Tools tool = masterToolsRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Tools not found with id: " + id));

        try {
            masterToolsRepository.delete(tool);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("Cannot delete tool because it is being used");
            }
        }
    @Override
    public CreateMasterProgrammingLanguagesResponse createMasterProgrammingLanguages(CreateMasterProgrammingLanguagesRequest request){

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

        ProgrammingLanguages programmingLanguages = new ProgrammingLanguages(); 
        programmingLanguages.setName(request.getName());
        programmingLanguages.setCreatedBy(username);
        programmingLanguages.setCreatedAt(LocalDateTime.now());
        programmingLanguages.setUpdatedAt(LocalDateTime.now());
        
        masterProgrammingLanguagesRepository.save(programmingLanguages);
        return CreateMasterProgrammingLanguagesResponse.builder()
                .programmingLanguages(programmingLanguages)
                .build();
    }

     @Override
    public List<GetMasterProgrammingLanguagesResponse> searchProgrammingLanguages(String search) {
        List<ProgrammingLanguages> programmingLanguages;

        if (search == null || search.isBlank()) {
            programmingLanguages = masterProgrammingLanguagesRepository.findAll();
        } else {
            programmingLanguages = masterProgrammingLanguagesRepository.findByNameContainingIgnoreCase(search);
        }

        return programmingLanguages.stream()
                .map(
                    programmingLanguage -> GetMasterProgrammingLanguagesResponse.builder()
                                .id(programmingLanguage.getId())
                                .name(programmingLanguage.getName())
                                .createdBy(programmingLanguage.getCreatedBy())
                                .createdAt(programmingLanguage.getCreatedAt())
                                .updatedAt(programmingLanguage.getUpdatedAt())
                                .build()
                )
                .toList();
    }

    @Override
    public UpdateMasterProgrammingLanguagesResponse updateMasterProgrammingLanguages(Long id, UpdateMasterProgrammingLanguagesRequest request) {

    ProgrammingLanguages programmingLanguages = masterProgrammingLanguagesRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Skill not found"));

    programmingLanguages.setName(request.getName().trim());

    ProgrammingLanguages updated = masterProgrammingLanguagesRepository.save(programmingLanguages);

    return UpdateMasterProgrammingLanguagesResponse.builder()
            .id(updated.getId())
            .name(updated.getName())
            .createdBy(updated.getCreatedBy())
            .createdAt(updated.getCreatedAt())
            .updatedAt(LocalDateTime.now())
            .build();

    }
    @Override
    @Transactional
    public void deleteMasterProgrammingLanguages(Long id){ 
        ProgrammingLanguages programmingLanguage = masterProgrammingLanguagesRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("ProgrammingLanguages not found with id: " + id));

        try {
            masterProgrammingLanguagesRepository.delete(programmingLanguage);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("Cannot delete programmingLanguage because it is being used");
            }
    }
    
    @Override     
    public CreateMasterFileFormatResponse createMasterFileFormats(CreateMasterFileFormatRequest request){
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

        masterFileFormatsRepository.findByName(request.getName())
                .ifPresent(existing -> {
                    throw new BadRequestException("File format name already exists");
                });

        FileFormats entity = FileFormats.builder()
                .name(request.getName().trim())
                .nameFormat(request.getNameFormat().trim())
                .createdBy(username) // or get from SecurityContext
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        FileFormats saved = masterFileFormatsRepository.save(entity);

        return CreateMasterFileFormatResponse.builder()
                .masterFileFormat(saved)
                .build();
    }

    @Override
    public CreateMasterSenioritiesResponse createMasterSeniorities(CreateMasterSenioritiesRequest request){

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

        List<Seniorities> overlaps = masterSenioritiesRepository.findOverlappingRanges(
                request.getFromExperience(),
                request.getToExperience()
        );
        
        if (!overlaps.isEmpty()) {
            throw new BadRequestException("Experience range overlaps with existing seniorities");
        }

        
        Seniorities entity = Seniorities.builder()
                .name(request.getName())
                .fromExperience(request.getFromExperience())
                .toExperience(request.getToExperience())
                .createdBy(username)
                .build();

        Seniorities saved = masterSenioritiesRepository.save(entity);
        
        return CreateMasterSenioritiesResponse.builder()
                        .masterSeniorities(saved)
                        .build();
    }

}