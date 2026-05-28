package com.fpt.ibom.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fpt.ibom.dto.request.CreateProfileRequest;
import com.fpt.ibom.dto.response.CreateProfileResponse;
import com.fpt.ibom.service.interfaces.ProfileService;

import lombok.RequiredArgsConstructor;
@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:8080"}, allowCredentials = "true")
@RequiredArgsConstructor
public class ProfileController {
    private final ProfileService profileService;

    @PostMapping("")
    public ResponseEntity<CreateProfileResponse> createProfile(@RequestBody CreateProfileRequest createProfileRequest) {
        CreateProfileResponse response = profileService.createProfile(createProfileRequest);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    // @PostMapping("/copy/{sourceProfileId}")
    // public ResponseEntity<CopyProfileResponse> copyProfile(@PathVariable UUID sourceProfileId, @RequestBody CopyProfileRequest copyProfileRequest){
    //     CopyProfileResponse response = profileService.copyProfile(sourceProfileId, copyProfileRequest);
    //     return ResponseEntity.status(HttpStatus.CREATED).body(response);
    // }
    
}
