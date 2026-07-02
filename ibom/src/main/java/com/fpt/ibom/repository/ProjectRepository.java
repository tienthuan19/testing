package com.fpt.ibom.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.Project;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    Optional<Project> findByProfileId(UUID profileId);
    Optional<Project> findByProfileIdAndId(UUID profileId, Long id);
}

