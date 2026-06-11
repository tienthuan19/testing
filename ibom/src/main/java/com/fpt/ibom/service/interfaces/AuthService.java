package com.fpt.ibom.service.interfaces;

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


public interface AuthService {
    LoginResponse login(LoginRequest loginRequest);
    RegisterResponse register(RegisterRequest registerRequest);
    RefreshTokenResponse refreshToken(RefreshTokenRequest refreshTokenRequest);
    ForgotPasswordResponse forgotPassword(ForgotPasswordRequest forgotPasswordRequest);
    ResetPasswordResponse resetPassword(ResetPasswordRequest resetPasswordRequest);
    void logout(LogoutRequest logoutRequest);

}
