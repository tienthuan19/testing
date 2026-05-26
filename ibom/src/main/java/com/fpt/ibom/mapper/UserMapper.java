package com.fpt.ibom.mapper;

import com.fpt.ibom.dto.response.UserInfoResponse;
import com.fpt.ibom.entity.User;



public class UserMapper{
    public static UserInfoResponse toUserInfoResponse(User user) {
        if (user == null) {
            return null;
        }
        return UserInfoResponse.builder()
                .username(user.getUsername())
                .email(user.getEmail())
                .role(UserInfoResponse.Role.valueOf(user.getRole().name()))
                .build();
    }

    public static User toUser(UserInfoResponse userInfo) {
        if (userInfo == null) {
            return null;
        }
        return User.builder()
                .username(userInfo.getUsername())
                .email(userInfo.getEmail())
                .role(User.Role.valueOf(userInfo.getRole().name()))
                .build();
    }
}
