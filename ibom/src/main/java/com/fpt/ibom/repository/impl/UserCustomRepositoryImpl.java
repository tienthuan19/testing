package com.fpt.ibom.repository.impl;

import com.fpt.ibom.dto.request.SearchLanguageRequest;
import com.fpt.ibom.dto.request.SearchSkillRequest;
import com.fpt.ibom.entity.ProfileLanguage;
import com.fpt.ibom.entity.User;
import com.fpt.ibom.repository.UserCustomRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;

import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class UserCustomRepositoryImpl implements UserCustomRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @SuppressWarnings("unchecked")
    public List<User> searchMembersBySkills(List<SearchSkillRequest> criteriaList) {
        if (criteriaList == null || criteriaList.isEmpty()) {
            return List.of();
        }

        StringBuilder jpql = new StringBuilder(
                "SELECT u FROM User u " +
                        "JOIN Profile p ON p.user.id = u.id " +
                        "JOIN p.skills ps " +
                        "WHERE "
        );

        for (int i = 0; i < criteriaList.size(); i++) {
            if (i > 0) jpql.append(" OR ");

            jpql.append("(ps.skill.id = :skillId").append(i)
                    .append(" AND ps.experienceYears = :senId").append(i).append(")");
        }

        jpql.append(" GROUP BY u.id HAVING COUNT(DISTINCT ps.skill.id) = :skillCount");

        Query query = entityManager.createQuery(jpql.toString(), User.class);

        for (int i = 0; i < criteriaList.size(); i++) {
            SearchSkillRequest criteria = criteriaList.get(i);

            query.setParameter("skillId" + i, criteria.getSkillId());

            query.setParameter("senId" + i, criteria.getSeniorityId().intValue());
        }
        query.setParameter("skillCount", (long) criteriaList.size());

        return query.getResultList();
    }

    @Override
    @SuppressWarnings("unchecked")
    public List<User> searchMembersByLanguages(List<SearchLanguageRequest> criteriaList) {
        if (criteriaList == null || criteriaList.isEmpty()) {
            return List.of();
        }
        StringBuilder jpql = new StringBuilder(
                "SELECT u FROM User u " +
                        "JOIN Profile p ON p.user.id = u.id " +
                        "JOIN p.languages pl " +
                        "WHERE "
        );

        for (int i = 0; i < criteriaList.size(); i++) {
            if (i > 0) jpql.append(" OR ");
            jpql.append("(pl.language.id = :langId").append(i)
                    .append(" AND pl.level = :level").append(i).append(")");
        }
        jpql.append(" GROUP BY u.id HAVING COUNT(DISTINCT pl.language.id) = :langCount");

        Query query = entityManager.createQuery(jpql.toString(), User.class);

        for (int i = 0; i < criteriaList.size(); i++) {
            SearchLanguageRequest criteria = criteriaList.get(i);
            query.setParameter("langId" + i, criteria.getLanguageId());
            ProfileLanguage.LanguageLevel enumLevel = ProfileLanguage.LanguageLevel.valueOf(criteria.getLevel().toUpperCase());
            query.setParameter("level" + i, enumLevel);
        }
        query.setParameter("langCount", (long) criteriaList.size());

        return query.getResultList();
    }
}