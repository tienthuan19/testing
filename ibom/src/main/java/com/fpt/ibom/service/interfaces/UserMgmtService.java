package com.fpt.ibom.service.interfaces;

import java.util.List;

import com.fpt.ibom.dto.request.SearchLanguageRequest;
import com.fpt.ibom.dto.request.SearchSkillRequest;
import com.fpt.ibom.dto.response.usermgnt.UserAccountListResponse;
import com.fpt.ibom.dto.response.usermgnt.ChangeAccountStatusResponse;
import org.springframework.data.domain.Page;

public interface UserMgmtService {
   List<UserAccountListResponse> getUserAccountList(String role, String search);
   ChangeAccountStatusResponse toggleUserActiveStatus(Long id);
   List<UserAccountListResponse> searchMembersBySkills(List<SearchSkillRequest> criteriaList);
   List<UserAccountListResponse> searchMembersByLanguages(List<SearchLanguageRequest> criteriaList);
   Page<UserAccountListResponse> getMembersPaginated(int page, int size);
}
