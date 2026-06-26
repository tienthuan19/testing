package com.fpt.ibom.repository;

import com.fpt.ibom.dto.request.SearchLanguageRequest;
import com.fpt.ibom.dto.request.SearchSkillRequest;
import com.fpt.ibom.entity.User;

import java.util.List;

public interface UserCustomRepository {
    List<User> searchMembersBySkills(List<SearchSkillRequest> criteriaList);
    List<User> searchMembersByLanguages(List<SearchLanguageRequest> criteriaList);
}
