package com.fpt.ibom.service.impl;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import com.fpt.ibom.repository.UserMgmtRepository;
import com.fpt.ibom.service.interfaces.UserMgmtService;
import com.fpt.ibom.dto.response.usermgnt.UserAccountListResponce;
import com.fpt.ibom.entity.User;

import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserMgmtServiceImpl implements UserMgmtService {
    private final UserMgmtRepository userMgmtRepository;

    @Override
    public List<UserAccountListResponce> getUserAccountList(String role, String search) {
        if (search == null || search.isEmpty()) {
            User.Role userRole;
            try {
                userRole = User.Role.valueOf(role.toUpperCase());
            } catch (IllegalArgumentException | NullPointerException ex) {
                return Collections.emptyList();
            }

            return userMgmtRepository.findByRole(userRole)
                    .stream()
                    .map(user -> new UserAccountListResponce(user.getUsername(), 
                                                                user.getEmail(), 
                                                                user.getRole(), 
                                                                user.getIsActive()))
                    .toList();
        } else {
            return userMgmtRepository.findByUsernameContainingIgnoreCase(search)
                    .stream()
                    .map(user -> new UserAccountListResponce(user.getUsername(), 
                                                                user.getEmail(), 
                                                                user.getRole(), 
                                                                user.getIsActive()))
                    .toList();
        }
    }
}
