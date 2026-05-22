package com.fpt.ibom.service.impl;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.fpt.ibom.dto.request.LoginRequest;
import com.fpt.ibom.dto.response.LoginResponse;
import com.fpt.ibom.dto.response.UserInfoResponse;
import com.fpt.ibom.entity.User;
import com.fpt.ibom.repository.UserRepository;
import com.fpt.ibom.service.interfaces.AuthService;
import com.fpt.ibom.util.JwtUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    @Override
    public LoginResponse login(LoginRequest loginRequest) {
        Optional<User> userOpt = userRepository.findByEmail(loginRequest.getEmail());

        if (userOpt.isEmpty()) {
            return LoginResponse.builder()
                    .message("Log in attempt is invalid")
                    .build();
        }

        User user = userOpt.get();

        // Support both bcrypt-hashed passwords and plaintext for development.
        String stored = user.getPassword();
        String supplied = loginRequest.getPassword();

        boolean passwordMatches;
        if (stored != null && stored.startsWith("$2")) {
            // Likely a bcrypt hash
            passwordMatches = passwordEncoder.matches(supplied, stored);
        } else {
            // Fallback to plain comparison (development only)
            passwordMatches = stored != null && stored.equals(supplied);
        }

        if (!passwordMatches) {
            return LoginResponse.builder()
                    .message("Log in attempt is invalid")
                    .build();
        }

        if (!user.getIsActive()) {
            return LoginResponse.builder()
                    .message("Your account is inactive. Please contact the administrator.")
                    .build();
        }


        String token = jwtUtil.generateToken(user.getUsername(), user.getId());

        UserInfoResponse userInfo = UserInfoResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(UserInfoResponse.Role.valueOf(user.getRole().name()))
                .build();

        return LoginResponse.builder()
                .token(token)
                .user(userInfo)
                .message("Login successful")
                .build();

    }

    @Override
    public UserInfoResponse getCurrentUser(String token) {
        String username = jwtUtil.getUsernameFromToken(token);

        if (username == null) {
            return null;
        }

        Optional<User> userOpt = userRepository.findByUsername(username);

        if (userOpt.isEmpty()) {
            return null;
        }

        User user = userOpt.get();

        return UserInfoResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(UserInfoResponse.Role.valueOf(user.getRole().name()))
                .build();
    }

    @Override
    public LoginResponse refreshToken(String token) {
        if (!jwtUtil.validateToken(token)) {
            return LoginResponse.builder()
                    .message("Invalid token")
                    .build();
        }

        String username = jwtUtil.getUsernameFromToken(token);
        Optional<User> userOpt = userRepository.findByUsername(username);

        if (userOpt.isEmpty()) {
            return LoginResponse.builder()
                    .message("User not found")
                    .build();
        }

        User user = userOpt.get();
        String newToken = jwtUtil.generateToken(user.getUsername(), user.getId());

        return LoginResponse.builder()
                .token(newToken)
                .message("Token refreshed")
                .build();
    }

    @Override
    public void logout(String token) {
        
    }
}
