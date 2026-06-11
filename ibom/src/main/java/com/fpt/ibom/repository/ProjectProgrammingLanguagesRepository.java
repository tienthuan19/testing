package com.fpt.ibom.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.ProjectProgrammingLanguages;

@Repository
public interface ProjectProgrammingLanguagesRepository extends JpaRepository<ProjectProgrammingLanguages, Long> {
    boolean existsByProjectIdAndProgrammingLanguagesId(Long projectId, Long programmingLanguagesId);
}
