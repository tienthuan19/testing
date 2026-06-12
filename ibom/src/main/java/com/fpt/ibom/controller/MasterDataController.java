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

import com.fpt.ibom.service.interfaces.MasterDataService;
import com.fpt.ibom.dto.response.*;
import com.fpt.ibom.dto.request.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/master")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:8080"}, allowCredentials = "true")
@RequiredArgsConstructor
public class MasterDataController {
    private final MasterDataService masterDataService;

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

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PostMapping("/tools")
    public ResponseEntity<CreateMasterToolsResponse> createMasterTools(@Valid @RequestBody CreateMasterToolsRequest request) {
        CreateMasterToolsResponse response = masterDataService.createMasterTools(request);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PostMapping("/programminglanguages")
    public ResponseEntity<CreateMasterProgrammingLanguagesResponse> createMasterProgrammingLanguages(@Valid @RequestBody CreateMasterProgrammingLanguagesRequest request) {
        CreateMasterProgrammingLanguagesResponse response = masterDataService.createMasterProgrammingLanguages(request);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PostMapping("/seniorities")
    public ResponseEntity<CreateMasterSenioritiesResponse> createMasterSeniorities(@Valid @RequestBody CreateMasterSenioritiesRequest request) {
        CreateMasterSenioritiesResponse response = masterDataService.createMasterSeniorities(request);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PostMapping("/file-formats")
    public ResponseEntity<CreateMasterFileFormatResponse> createMasterFileFormats(@Valid @RequestBody CreateMasterFileFormatRequest request) {
        CreateMasterFileFormatResponse response = masterDataService.createMasterFileFormats(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/seniorities?search=")
    public ResponseEntity<List<GetMasterSenioritiesResponse>> searchSeniorities(@RequestParam(required = false) String search) {
        List<GetMasterSenioritiesResponse> responses = masterDataService.searchSeniorities(search);
        return ResponseEntity.ok(responses);
    }
    @GetMapping("/file-formats?search")
    public ResponseEntity<List<GetMasterFileFormatsResponse>> searchFileFormats(@RequestParam(required = false) String search) {
        List<GetMasterFileFormatsResponse> responses = masterDataService.searchFileFormats(search);
        return ResponseEntity.ok(responses);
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
    @PutMapping("/seniorities/{id}")
    public ResponseEntity<UpdateMasterSenioritiesResponse> updateMasterSeniorities(@PathVariable Long id, @Valid @RequestBody UpdateMasterSenioritiesRequest request) {
        UpdateMasterSenioritiesResponse response = masterDataService.updateMasterSeniorities(id, request);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PutMapping("/file-formats/{id}")
    public ResponseEntity<UpdateMasterFileFormatsResponse> updateMasterFileFormat(@PathVariable Long id, @Valid @RequestBody UpdateMasterFileFormatsRequest request) {
        UpdateMasterFileFormatsResponse response = masterDataService.updateMasterFileFormats(id, request);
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
    @GetMapping("/tools")
public ResponseEntity<List<GetMasterToolsResponse>> searchTools(
        @RequestParam(required = false) String search) {

    List<GetMasterToolsResponse> responses = masterDataService.searchTools(search);
    return ResponseEntity.ok(responses);
}

    @GetMapping("/programming-languages")
    public ResponseEntity<List<GetMasterProgrammingLanguagesResponse>> searchProgrammingLanguages(
            @RequestParam(required = false) String search) {

        List<GetMasterProgrammingLanguagesResponse> responses =
                masterDataService.searchProgrammingLanguages(search);

        return ResponseEntity.ok(responses);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PutMapping("/tools/{id}")
    public ResponseEntity<UpdateMasterToolsResponse> updateMasterTools(
            @PathVariable Long id,
            @Valid @RequestBody UpdateMasterToolsRequest request) {

        UpdateMasterToolsResponse response =
                masterDataService.updateMasterTools(id, request);

        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PutMapping("/programming-languages/{id}")
    public ResponseEntity<UpdateMasterProgrammingLanguagesResponse> updateMasterProgrammingLanguages(
            @PathVariable Long id,
            @Valid @RequestBody UpdateMasterProgrammingLanguagesRequest request) {

        UpdateMasterProgrammingLanguagesResponse response =
                masterDataService.updateMasterProgrammingLanguages(id, request);

        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @DeleteMapping("/tools/{id}")
    public ResponseEntity<Void> deleteMasterTools(@PathVariable Long id) {

        masterDataService.deleteMasterTools(id);
        return ResponseEntity.ok().build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @DeleteMapping("/programming-languages/{id}")
    public ResponseEntity<Void> deleteMasterProgrammingLanguages(@PathVariable Long id) {

        masterDataService.deleteMasterProgrammingLanguages(id);
        return ResponseEntity.ok().build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @DeleteMapping("/seniorities/{id}")
    public ResponseEntity<Void> deleteMasterSeniorities(@PathVariable Long id) {
        masterDataService.deleteMasterSeniorities(id);
        return ResponseEntity.ok().build();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @DeleteMapping("/file-formats/{id}")
    public ResponseEntity<Void> deleteMasterFileFormat(@PathVariable Long id) {
        masterDataService.deleteMasterFileFormats(id);
        return ResponseEntity.ok().build();
    }

}