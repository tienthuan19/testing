package com.fpt.ibom.service.impl;


import java.time.LocalDateTime;
import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import com.fpt.ibom.dto.request.CreateMasterLanguageRequest;
import com.fpt.ibom.dto.request.CreateMasterSkillsRequest;
import com.fpt.ibom.dto.request.UpdateMasterLanguageRequest;
import com.fpt.ibom.dto.request.UpdateMasterSkillsRequest;
import com.fpt.ibom.dto.response.CreateMasterLanguageResponse;
import com.fpt.ibom.dto.response.CreateMasterSkillsResponse;
import com.fpt.ibom.dto.response.GetMasterLanguageResponse;
import com.fpt.ibom.dto.response.GetMasterSkillsResponse;
import com.fpt.ibom.dto.response.UpdateMasterLanguageResponse;
import com.fpt.ibom.dto.response.UpdateMasterSkillsResponse;
import com.fpt.ibom.entity.master.MasterLanguage;
import com.fpt.ibom.entity.master.MasterSkills;
import com.fpt.ibom.exception.ConflictException;
import com.fpt.ibom.exception.ResourceNotFoundException;
import com.fpt.ibom.repository.MasterLanguageRepository;
import com.fpt.ibom.repository.MasterSkillsRepository;
import com.fpt.ibom.service.interfaces.MasterDataService;

@Service
public class MasterDataServiceImpl implements MasterDataService {

    private final MasterLanguageRepository masterLanguageRepository;   
    private final MasterSkillsRepository masterSkillsRepository;

    public MasterDataServiceImpl(MasterLanguageRepository masterLanguageRepository, MasterSkillsRepository masterSkillsRepository) {
        this.masterLanguageRepository = masterLanguageRepository;
        this.masterSkillsRepository = masterSkillsRepository;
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
}