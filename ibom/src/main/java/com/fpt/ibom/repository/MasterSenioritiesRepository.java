package com.fpt.ibom.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.master.Seniorities;

@Repository
public interface MasterSenioritiesRepository extends JpaRepository<Seniorities, Long> {
    

@Query("""
    SELECT s FROM Seniorities s
    WHERE 
        (:toExperience IS NULL OR s.fromExperience < :toExperience)
    AND 
        (s.toExperience IS NULL OR s.toExperience > :fromExperience)
""")
List<Seniorities> findOverlappingRanges(
        @Param("fromExperience") int fromExperience,
        @Param("toExperience") Integer toExperience
);


}
