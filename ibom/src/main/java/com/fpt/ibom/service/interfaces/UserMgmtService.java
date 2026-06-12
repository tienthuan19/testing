package com.fpt.ibom.service.interfaces;

import java.util.List;

import com.fpt.ibom.dto.response.usermgnt.UserAccountListResponce;
import com.fpt.ibom.dto.response.usermgnt.ChangeAccountStatusResponse;

public interface UserMgmtService {
   List<UserAccountListResponce> getUserAccountList(String role, String search);
   ChangeAccountStatusResponse toggleUserActiveStatus(Long id);
}
