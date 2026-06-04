package com.fpt.ibom.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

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
import com.fpt.ibom.repository.MasterLanguageRepository;
import com.fpt.ibom.repository.MasterSkillsRepository;
import com.fpt.ibom.service.interfaces.MasterDataService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/master")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:8080"}, allowCredentials = "true")
@RequiredArgsConstructor
public class MasterDataController {
    private final MasterDataService masterDataService;
    private final MasterLanguageRepository masterLanguageRepository;
    private final MasterSkillsRepository masterSkillsRepository;

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PostMapping("/skills")
    public ResponseEntity<CreateMasterSkillsResponse> createMasterSkills(@Valid @RequestBody CreateMasterSkillsRequest request) {
        CreateMasterSkillsResponse response = masterDataService.createMasterSkills(request);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PostMapping("/languages")
    public ResponseEntity<CreateMasterLanguageResponse> createMasterLanguages(@Valid @RequestBody CreateMasterLanguageRequest request) {
        CreateMasterLanguageResponse response = masterDataService.createMasterLanguages(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/skills")
    public ResponseEntity<List<GetMasterSkillsResponse>> searchSkills(@RequestParam(required = false) String search) {
        List<GetMasterSkillsResponse> responses = masterDataService.searchSkills(search);
        return ResponseEntity.ok(responses);
    }
    @GetMapping("/languages")
    public ResponseEntity<List<GetMasterLanguageResponse>> searchLanguages(@RequestParam(required = false) String search) {
        List<GetMasterLanguageResponse> responses = masterDataService.searchLanguages(search);
        return ResponseEntity.ok(responses);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PutMapping("/skills/{id}")
    public ResponseEntity<UpdateMasterSkillsResponse> updateMasterSkills(@PathVariable Long id, @Valid @RequestBody UpdateMasterSkillsRequest request) {
        UpdateMasterSkillsResponse response = masterDataService.updateMasterSkills(id, request);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PutMapping("/languages/{id}")
    public ResponseEntity<UpdateMasterLanguageResponse> updateMasterLanguages(@PathVariable Long id, @Valid @RequestBody UpdateMasterLanguageRequest request) {
        UpdateMasterLanguageResponse response = masterDataService.updateMasterLanguages(id, request);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @DeleteMapping("/skills/{id}")
    public ResponseEntity<Void> deleteMasterSkills(@PathVariable Long id) {
        masterDataService.deleteMasterSkills(id);
        return ResponseEntity.ok().build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @DeleteMapping("/languages/{id}")
    public ResponseEntity<Void> deleteMasterLanguages(@PathVariable Long id) {
        masterDataService.deleteMasterLanguages(id);
        return ResponseEntity.ok().build();
    }
}