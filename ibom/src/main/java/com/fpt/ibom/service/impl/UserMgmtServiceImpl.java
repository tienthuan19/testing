package com.fpt.ibom.service.impl;

import java.util.Optional;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import com.fpt.ibom.exception.BadRequestException;
import com.fpt.ibom.repository.UserMgmtRepository;
import com.fpt.ibom.security.CustomUserDetails;
import com.fpt.ibom.service.interfaces.UserMgmtService;
import com.fpt.ibom.dto.response.usermgnt.ChangeAccountStatusResponse;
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

    @Override
    public ChangeAccountStatusResponse toggleUserActiveStatus(Long id) {
        Long currentUserId = resolveCurrentUserId();
        if (currentUserId != null && currentUserId.equals(id)) {
            throw new BadRequestException("Cannot deactivate your own account");
        }

        User user = userMgmtRepository.findById(id)
                .orElseThrow(() -> new BadRequestException("User not found with id: " + id));

        user.setIsActive(!Boolean.TRUE.equals(user.getIsActive()));
        userMgmtRepository.save(user);

        return new ChangeAccountStatusResponse(user.getId(), user.getEmail(), user.getRole(), user.getIsActive());
    }

    private Long resolveCurrentUserId() {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        //
        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal() == null) {
            return null;
        }
        
        Object principal = authentication.getPrincipal();
        if (principal instanceof CustomUserDetails currentUser) {
            return currentUser.getUserId();
        }

        return null;
    }
}
