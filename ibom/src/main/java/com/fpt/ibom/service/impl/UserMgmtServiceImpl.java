package com.fpt.ibom.service.impl;

import java.util.Collections;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.fpt.ibom.dto.request.SearchLanguageRequest;
import com.fpt.ibom.dto.request.SearchSkillRequest;
import com.fpt.ibom.dto.response.usermgnt.ChangeAccountStatusResponse;
import com.fpt.ibom.dto.response.usermgnt.ProfileResponse;
import com.fpt.ibom.dto.response.usermgnt.UserAccountListResponse;
import com.fpt.ibom.entity.User;
import com.fpt.ibom.exception.BadRequestException;
import com.fpt.ibom.repository.ProfileRepository;
import com.fpt.ibom.repository.UserMgmtRepository;
import com.fpt.ibom.repository.UserRepository;
import com.fpt.ibom.security.CustomUserDetails;
import com.fpt.ibom.service.interfaces.UserMgmtService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserMgmtServiceImpl implements UserMgmtService {
    private final UserMgmtRepository userMgmtRepository;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    
    //Built-in Mapper
    private UserAccountListResponse mapToResponse(User user) {
        List<ProfileResponse> profiles = user.getProfiles()
                .stream()
                .map(profile -> ProfileResponse.builder()
                        .profileId(profile.getId())
                        .profileName(profile.getProfilename())
                        .build())
                .toList();
        
            return UserAccountListResponse.builder()
                    .id(user.getId())
                    .name(user.getUsername())
                    .email(user.getEmail())
                    .role(user.getRole())
                    .isActive(user.getIsActive())
                    .profiles(profiles)
                    .build();
    }




    @Override
    public List<UserAccountListResponse> getUserAccountList(String role, String search) {
        User.Role userRole;
        try {
            userRole = User.Role.valueOf(role.toUpperCase());
        } catch (IllegalArgumentException | NullPointerException ex) {
            return Collections.emptyList();
        }

        if (search == null || search.trim().isEmpty()) {
            return userMgmtRepository.findByRole(userRole)
                    .stream()
                    .map(this::mapToResponse)
                    .toList();
        } else {
            return userMgmtRepository.findByRoleAndUsernameContainingIgnoreCase(userRole, search.trim())
                    .stream()
                    .map(this::mapToResponse)
                    .toList();
        }
    }

    @Override
    @Transactional
    public ChangeAccountStatusResponse toggleUserActiveStatus(Long id) {
        Long currentUserId = resolveCurrentUserId();
        if (currentUserId == null) {
            throw new BadRequestException("Unauthorized access or could not identify the current user.");
        }
        if (currentUserId.equals(id)) {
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

    @Override
    public List<UserAccountListResponse> searchMembersBySkills(List<SearchSkillRequest> criteriaList) {
        List<User> users = userRepository.searchMembersBySkills(criteriaList);

        return users.stream().map(user -> {
            UserAccountListResponse responseUserList = new UserAccountListResponse();
            responseUserList.setName(user.getUsername());
            responseUserList.setEmail(user.getEmail());
            responseUserList.setRole(user.getRole());
            responseUserList.setIsActive(user.getIsActive());
            return responseUserList;
        }).toList();
    }
    @Override
    public List<UserAccountListResponse> searchMembersByLanguages(List<SearchLanguageRequest> criteriaList) {
        List<User> users = userRepository.searchMembersByLanguages(criteriaList);

        //Map
        return users.stream().map(user -> {
            UserAccountListResponse dto = new UserAccountListResponse();
            dto.setName(user.getUsername());
            dto.setEmail(user.getEmail());
            dto.setRole(user.getRole());
            dto.setIsActive((user.getIsActive()));
            return dto;
        }).toList();
    }

    public Page<UserAccountListResponse> getMembersPaginated(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);

        Page<User> userPage = userRepository.findByRole(User.Role.MEMBER, pageable);

        return userPage.map(this::mapToResponse);
    }
}
