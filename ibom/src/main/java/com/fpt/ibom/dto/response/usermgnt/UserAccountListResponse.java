package com.fpt.ibom.dto.response.usermgnt;

import java.util.List;

import com.fpt.ibom.entity.User;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserAccountListResponse {
    private Long id;
    private String name;
    private String email;
    private User.Role role;
    private Boolean isActive;
    private List<ProfileResponse> profiles;
}
