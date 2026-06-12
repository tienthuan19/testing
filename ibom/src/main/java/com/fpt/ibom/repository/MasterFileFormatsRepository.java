package com.fpt.ibom.repository;

import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

import com.fpt.ibom.entity.master.FileFormats;


public interface MasterFileFormatsRepository extends JpaRepository<FileFormats, Long>{
    Optional<FileFormats> findByName(String name);
    List<FileFormats> findByNameContainingIgnoreCase(String search);
}
