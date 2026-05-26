package com.fpt.ibom.service.impl;

import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.Random;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.fpt.ibom.dto.request.ForgotPasswordRequest;
import com.fpt.ibom.dto.request.LoginRequest;
import com.fpt.ibom.dto.request.RefreshTokenRequest;
import com.fpt.ibom.dto.request.RegisterRequest;
import com.fpt.ibom.dto.request.ResetPasswordRequest;
import com.fpt.ibom.dto.response.ForgotPasswordResponse;
import com.fpt.ibom.dto.response.LoginResponse;
import com.fpt.ibom.dto.response.RefreshTokenResponse;
import com.fpt.ibom.dto.response.RegisterResponse;
import com.fpt.ibom.dto.response.ResetPasswordResponse;
import com.fpt.ibom.dto.response.UserInfoResponse;
import com.fpt.ibom.entity.PasswordResetToken;
import com.fpt.ibom.entity.RefreshToken;
import com.fpt.ibom.entity.User;
import com.fpt.ibom.repository.PasswordResetTokenRepository;
import com.fpt.ibom.repository.RefreshTokenRepository;
import com.fpt.ibom.repository.UserRepository;
import com.fpt.ibom.security.JwtTokenProvider;
import com.fpt.ibom.service.interfaces.AuthService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository pwResetTokenRepository;
    private final RefreshTokenRepository refreshTokenRepository;

    private final JwtTokenProvider jwtTokenProvider;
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

        if (!user.getIsActive()) {
            throw new AccessDeniedException("Account is inactive. Please contact support.");
        }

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


        String accessToken = jwtTokenProvider.generateToken(user.getUsername(), user.getId());
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getUsername(), user.getId());
        
        //Save refresh token to DB
        //expiry date = right now + 7 days.
        RefreshToken refreshTokenEntity = RefreshToken.builder()
            .token(refreshToken)
            .user(user)
            .expiryDate(new Date(System.currentTimeMillis() + 7 * 24 * 60 * 60 * 1000))
            .build();
        
        if (refreshTokenEntity != null) {
            refreshTokenRepository.save(refreshTokenEntity);
        }
        UserInfoResponse userInfo = UserInfoResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(UserInfoResponse.Role.valueOf(user.getRole().name()))
                .build();

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .userInfo(userInfo)
                .message("Login successful")
                .build();

    }

    @Override
    public RegisterResponse register(RegisterRequest registerRequest) {
        String verificationCode = "ABC123"; 
        if (!registerRequest.getEmail().contains("@fpt.com") && !registerRequest.getEmail().contains("@fsoft.com")) {
            throw new IllegalArgumentException("Invalid email format.");
        }

        if (!registerRequest.getPassword().matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$")) {
            throw new IllegalArgumentException("Password does not meet required criteria");
        }
        if (userRepository.findByEmail(registerRequest.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email is already in use.");
        }
        if (registerRequest.getVerificationCode() == null || !registerRequest.getVerificationCode().equals(verificationCode)) {
            throw new IllegalArgumentException("Invalid verification code.");
        }
        

        User newUser = User.builder()
            .username(registerRequest.getUsername())
            .email(registerRequest.getEmail())
            .password(passwordEncoder.encode(registerRequest.getPassword()))
            .role(User.Role.MEMBER)
            .isActive(true)
            .build();

        RefreshToken refreshToken = RefreshToken.builder()
            .token(jwtTokenProvider.generateRefreshToken(newUser.getUsername(), newUser.getId()))
            .user(newUser)
            .build();

        String token = jwtTokenProvider.generateToken(newUser.getUsername(), newUser.getId());
        userRepository.save(newUser);
        
        if (refreshToken != null) {
        refreshTokenRepository.save(refreshToken);
        }

        return RegisterResponse.builder()
            .token(token)
            .user(newUser)
            .message("Registration successful")
            .build();
    }

    @Override
    public RefreshTokenResponse refreshToken(RefreshTokenRequest refreshTokenRequest) {
        String refreshToken = refreshTokenRequest.getRefreshToken();
        if (!jwtTokenProvider.validateToken(refreshToken)) {
            return RefreshTokenResponse.builder()
                    .accessToken(null)
                    .build();
        }

        RefreshToken storedToken = refreshTokenRepository.findByToken(refreshToken)
            .orElse(null);

        if (storedToken == null) {
            return RefreshTokenResponse.builder()
                    .accessToken(null)
                    .build();
        }

        if (storedToken.getExpiryDate().before(new Date())) {
                return RefreshTokenResponse.builder()
                        .accessToken(null)
                        .build();
            }

        
        Optional<User> userOpt = userRepository.findById(storedToken.getUser().getId());

        if (userOpt.isEmpty()) {
            return RefreshTokenResponse.builder()
                .accessToken(null)
                .build();
            }

        User user = userOpt.get();
        String newToken = jwtTokenProvider.generateToken(user.getUsername(), user.getId());

        return RefreshTokenResponse.builder()
                .accessToken(newToken)
                .build();
    }

    @Override
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest forgotPasswordRequest) {
        String email = forgotPasswordRequest.getEmail();
        Optional<User> userOpt = userRepository.findByEmail(email);

        String genericMessage = "If an account with that email exists, a password reset link has been sent.";


        Date oneHourAgo = new Date(System.currentTimeMillis() - 60 * 60 * 1000);
            
            List<PasswordResetToken> recentRequests = 
            pwResetTokenRepository.findByEmailAndCreatedAtAfter(email, oneHourAgo);

            if (recentRequests.size() >= 5) {
                return ForgotPasswordResponse.builder()
                        .message("Too many requests. Please try again later.")
                        .build();
            }


        //Generate a random 6-digit verification code
        Random rng = new Random();
        int codeRng = 100000 + rng.nextInt(900000);
        String verificationCode = String.valueOf(codeRng);

        if (userOpt.isEmpty()) {
            return ForgotPasswordResponse.builder()
                    .message(genericMessage)
                    .verificationCode(verificationCode)
                    .build();
        }

        PasswordResetToken passwordResetToken = new PasswordResetToken();
        passwordResetToken.setEmail(email);
        passwordResetToken.setCode(verificationCode);
        passwordResetToken.setVerified(false);
        passwordResetToken.setCreatedAt(new Date());
        passwordResetToken.setExpiryDate(new Date(System.currentTimeMillis() + 5 * 60 * 1000)); // 5 mins

        pwResetTokenRepository.save(passwordResetToken);


        return ForgotPasswordResponse.builder()
                .message(genericMessage)
                .verificationCode(verificationCode)
                .build();
    }

    @Override
    public ResetPasswordResponse resetPassword(ResetPasswordRequest resetPasswordRequest) {
        if (!resetPasswordRequest.getNewPassword().matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$")) {
            throw new IllegalArgumentException("Password does not meet required criteria");
        }
        String email = resetPasswordRequest.getEmail();
        String code = resetPasswordRequest.getVerificationCode();
        String newPassword = resetPasswordRequest.getNewPassword();

        Optional<PasswordResetToken> tokenOpt = pwResetTokenRepository.findTopByEmailOrderByCreatedAtDesc(email);

        if (tokenOpt.isEmpty()) {
            return ResetPasswordResponse.builder()
                    .message("Invalid or expired verification code.")
                    .build();
        }

        PasswordResetToken token = tokenOpt.get();

        if (token.isVerified() || token.getExpiryDate().before(new Date()) || !token.getCode().equals(code)) {
            return ResetPasswordResponse.builder()
                    .message("Invalid or expired verification code.")
                    .build();
        }

        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            return ResetPasswordResponse.builder()
                    .message("No account associated with this email.")
                    .build();
        }

        User user = userOpt.get();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        token.setVerified(true);
        pwResetTokenRepository.save(token);

        return ResetPasswordResponse.builder()
                .message("Password reset successful.")
                .build();
    }
    @Override
    public void logout(String token) {
        
    }
}