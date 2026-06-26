package com.fpt.ibom.controller;

//import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;

import com.fpt.ibom.dto.response.usermgnt.ChangeAccountStatusResponse;
import com.fpt.ibom.dto.response.usermgnt.UserAccountListResponse;

import com.fpt.ibom.service.interfaces.UserMgmtService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:8080"}, allowCredentials = "true")
@RequiredArgsConstructor
public class UserMgmtController {
    private final UserMgmtService userMgmtService;

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @GetMapping("")
    public ResponseEntity<List<UserAccountListResponse>> getUserAccountList(@RequestParam String role, @RequestParam(required = false) String search) {
        List<UserAccountListResponse> response = userMgmtService.getUserAccountList(role, search);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @PutMapping("/{id}/toggle-active")
    public ResponseEntity<ChangeAccountStatusResponse> toggleUserActiveStatus(@PathVariable Long id) {
        ChangeAccountStatusResponse response = userMgmtService.toggleUserActiveStatus(id);
        return ResponseEntity.ok(response);
    }

}
