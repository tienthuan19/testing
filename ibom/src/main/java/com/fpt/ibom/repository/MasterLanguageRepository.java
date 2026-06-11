package com.fpt.ibom.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.master.MasterLanguage;

@Repository
public interface MasterLanguageRepository extends JpaRepository<MasterLanguage, Long> {
    //find by id
    Optional<MasterLanguage> findById(Long id);
    List<MasterLanguage> findByNameContainingIgnoreCase(String search);
}
