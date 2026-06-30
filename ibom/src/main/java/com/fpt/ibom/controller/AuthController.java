package com.fpt.ibom.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fpt.ibom.dto.request.ForgotPasswordRequest;
import com.fpt.ibom.dto.request.LoginRequest;
import com.fpt.ibom.dto.request.LogoutRequest;
import com.fpt.ibom.dto.request.RefreshTokenRequest;
import com.fpt.ibom.dto.request.RegisterRequest;
import com.fpt.ibom.dto.request.ResetPasswordRequest;
import com.fpt.ibom.dto.response.ForgotPasswordResponse;
import com.fpt.ibom.dto.response.LoginResponse;
import com.fpt.ibom.dto.response.RefreshTokenResponse;
import com.fpt.ibom.dto.response.RegisterResponse;
import com.fpt.ibom.dto.response.ResetPasswordResponse;
import com.fpt.ibom.dto.response.UserInfoResponse;
import com.fpt.ibom.security.CustomUserDetails;
import com.fpt.ibom.service.interfaces.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:8080"}, allowCredentials = "true")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest loginRequest) {
        LoginResponse response = authService.login(loginRequest);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@Valid @RequestBody RegisterRequest registerRequest) {
        RegisterResponse response = authService.register(registerRequest);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<RefreshTokenResponse> refreshToken(@RequestBody RefreshTokenRequest request) {
        RefreshTokenResponse response = authService.refreshToken(request);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ForgotPasswordResponse> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        ForgotPasswordResponse response = authService.forgotPassword(request);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/me")
    public ResponseEntity<UserInfoResponse> currentUser(
            @AuthenticationPrincipal CustomUserDetails user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        UserInfoResponse response = UserInfoResponse.builder()
                .id(user.getUserId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(
                        user.getAuthorities().stream()
                                .findFirst()
                                .map(a -> a.getAuthority().replace("ROLE_", ""))
                                .map(UserInfoResponse.Role::valueOf)
                                .orElse(null)
                )
                .build();

        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ResetPasswordResponse> resetPassword(@RequestBody ResetPasswordRequest request) {
        ResetPasswordResponse response = authService.resetPassword(request);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestBody LogoutRequest request) {
    authService.logout(request);
    return ResponseEntity.ok(Map.of(
            "message", "Logged out successfully"
    ));
    }
}

