package com.fpt.ibom.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.ProfileSkills;

@Repository
public interface ProfileSkillsRepository extends JpaRepository<ProfileSkills, Long> {
    Optional<ProfileSkills> findByProfileIdAndId(UUID profileId, Long id);
}

