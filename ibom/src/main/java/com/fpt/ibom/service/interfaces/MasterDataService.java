package com.fpt.ibom.service.interfaces;

import java.util.List;

import com.fpt.ibom.dto.request.CreateMasterLanguageRequest;
import com.fpt.ibom.dto.request.CreateMasterSkillsRequest;
import com.fpt.ibom.dto.request.UpdateMasterLanguageRequest;
import com.fpt.ibom.dto.request.UpdateMasterSkillsRequest;
import com.fpt.ibom.dto.response.CreateMasterLanguageResponse;
import com.fpt.ibom.dto.response.CreateMasterSkillsResponse;
import com.fpt.ibom.dto.response.GetMasterLanguageResponse;
import com.fpt.ibom.dto.response.GetMasterSkillsResponse;
import com.fpt.ibom.dto.response.UpdateMasterLanguageResponse;
import com.fpt.ibom.dto.response.UpdateMasterSkillsResponse;

public interface MasterDataService {
    CreateMasterSkillsResponse createMasterSkills(CreateMasterSkillsRequest request);
    CreateMasterLanguageResponse createMasterLanguages(CreateMasterLanguageRequest request);
    List<GetMasterSkillsResponse> searchSkills(String search);
    List<GetMasterLanguageResponse> searchLanguages(String search);
    UpdateMasterSkillsResponse updateMasterSkills(Long id, UpdateMasterSkillsRequest request);
    UpdateMasterLanguageResponse updateMasterLanguages(Long id, UpdateMasterLanguageRequest request);
    void deleteMasterSkills(Long id);
    void deleteMasterLanguages(Long id);
}
