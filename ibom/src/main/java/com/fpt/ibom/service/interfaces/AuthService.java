package com.fpt.ibom.service.interfaces;

import com.fpt.ibom.dto.request.LoginRequest;
import com.fpt.ibom.dto.response.LoginResponse;
import com.fpt.ibom.dto.response.UserInfoResponse;

public interface AuthService {
    LoginResponse login(LoginRequest loginRequest);
    UserInfoResponse getCurrentUser(String token);
    LoginResponse refreshToken(String token);
    void logout(String token);
}
