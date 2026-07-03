package com.fpt.ibom.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fpt.ibom.dto.request.SearchLanguageRequest;
import com.fpt.ibom.dto.request.SearchSkillRequest;
import com.fpt.ibom.dto.response.usermgnt.UserAccountListResponse;
import com.fpt.ibom.service.interfaces.UserMgmtService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RestController
@RequestMapping("/api/members")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:8080"}, allowCredentials = "true")
@RequiredArgsConstructor
public class MemberController {
    private final UserMgmtService userMgmtService;
    private final ObjectMapper objectMapper;

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @GetMapping("/search-by-skill")
    public ResponseEntity<List<UserAccountListResponse>> searchMembersBySkill(@RequestParam("skills") String skillsJson) {
        try {
            List<SearchSkillRequest> criteriaList = objectMapper.readValue(
                    skillsJson, new TypeReference<List<SearchSkillRequest>>() {}
            );

            List<UserAccountListResponse> response = userMgmtService.searchMembersBySkills(criteriaList);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @GetMapping("/search-by-language")
    public ResponseEntity<List<UserAccountListResponse>> searchMembersByLanguage(
            @RequestParam("langs") String langsJson) {
        try {
            List<SearchLanguageRequest> criteriaList = objectMapper.readValue(
                    langsJson, new TypeReference<List<SearchLanguageRequest>>() {}
            );

            List<UserAccountListResponse> response = userMgmtService.searchMembersByLanguages(criteriaList);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @GetMapping("")
    public ResponseEntity<Page<UserAccountListResponse>> getMembers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<UserAccountListResponse> response = userMgmtService.getMembersPaginated(page, size);
        return ResponseEntity.ok(response);
    }
}
