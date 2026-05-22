package com.fpt.ibom.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fpt.ibom.entity.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

}
