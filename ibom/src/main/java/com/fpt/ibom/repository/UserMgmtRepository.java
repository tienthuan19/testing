package com.fpt.ibom.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.User;

import java.util.List;

@Repository
public interface UserMgmtRepository extends JpaRepository<User, Long> {
    List<User> findByRole(User.Role role);
    List<User> findByUsernameContainingIgnoreCase(String username);
    List<User> findByRoleAndUsernameContainingIgnoreCase(User.Role role, String username);
}
