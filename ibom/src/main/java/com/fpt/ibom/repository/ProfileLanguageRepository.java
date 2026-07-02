package com.fpt.ibom.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.ProfileLanguage;

@Repository
public interface ProfileLanguageRepository extends JpaRepository<ProfileLanguage, Long> {
    Optional<ProfileLanguage> findByProfileId(UUID profileId);
    Optional<ProfileLanguage> findByProfileIdAndId(UUID profileId, Long id);
}

