package com.fpt.ibom.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.ProjectTools;

@Repository
public interface ProjectToolsRepository extends JpaRepository<ProjectTools, Long> {
    Optional<ProjectTools> findById(Long projectToolsId);
    boolean existsByProjectIdAndToolsId(Long projectId, Long projectToolsId);
}
