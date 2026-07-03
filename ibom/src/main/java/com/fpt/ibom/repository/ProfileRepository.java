package com.fpt.ibom.repository;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.Profile;
import com.fpt.ibom.entity.User;

@Repository
public interface ProfileRepository extends JpaRepository<Profile, java.util.UUID> {
    long countByUser(User user);
    boolean existsByUserAndProfilenameIgnoreCase(User user, String profilename);
    List<Profile> findByUserId(Long userId);
}
