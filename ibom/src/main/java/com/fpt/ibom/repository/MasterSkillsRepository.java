package com.fpt.ibom.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.master.MasterSkills;

@Repository
public interface MasterSkillsRepository extends JpaRepository<MasterSkills, Long> {
    //find by id
    MasterSkills findById(long id);
    List<MasterSkills> findByNameContainingIgnoreCase(String search);
}
