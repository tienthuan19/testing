package com.fpt.ibom.dto.response.usermgnt;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import com.fpt.ibom.entity.User;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChangeAccountStatusResponse {
    private Long id;
    private String email;
    private User.Role role;
    private Boolean isActive;
}
