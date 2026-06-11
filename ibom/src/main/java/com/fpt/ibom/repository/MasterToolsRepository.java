package com.fpt.ibom.repository;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.master.Tools;

@Repository
public interface MasterToolsRepository extends JpaRepository<Tools, Long> {
    //find by id
    Tools findById(long id);
    List<Tools> findByNameContainingIgnoreCase(String search);
}
