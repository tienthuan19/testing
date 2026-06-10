package com.fpt.ibom.dto.response.usermgnt;

import com.fpt.ibom.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserAccountListResponce {
    private String name;
    private String email;
    //User public enum Users Role
    private User.Role role;
    private Boolean isActive;

}
