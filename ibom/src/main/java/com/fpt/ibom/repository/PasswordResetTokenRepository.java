package com.fpt.ibom.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.PasswordResetToken;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    List<PasswordResetToken> findByEmailAndCreatedAtAfter(String email, LocalDateTime time);

    Optional<PasswordResetToken> findTopByEmailOrderByCreatedAtDesc(String email);
}

