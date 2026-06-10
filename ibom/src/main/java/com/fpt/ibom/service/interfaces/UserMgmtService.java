package com.fpt.ibom.service.interfaces;

import java.util.List;

import com.fpt.ibom.dto.response.usermgnt.UserAccountListResponce;

public interface UserMgmtService {
   List<UserAccountListResponce> getUserAccountList(String role, String search);
}
