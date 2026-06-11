package com.fpt.ibom.repository;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.master.ProgrammingLanguages;

@Repository
public interface MasterProgrammingLanguagesRepository extends JpaRepository<ProgrammingLanguages, Long> {
    //find by id
    ProgrammingLanguages findById(long id);
    List<ProgrammingLanguages> findByNameContainingIgnoreCase(String search);
}
