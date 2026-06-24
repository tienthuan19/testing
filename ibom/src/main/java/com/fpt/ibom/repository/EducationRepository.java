package com.fpt.ibom.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.Education;

@Repository
public interface EducationRepository extends JpaRepository<Education, Long> {
    Optional<Education> findByProfileId(UUID profileId);
    Optional<Education> findByProfileIdAndId(UUID profileId, Long id);
}
