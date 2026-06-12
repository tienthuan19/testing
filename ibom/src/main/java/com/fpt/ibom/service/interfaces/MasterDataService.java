package com.fpt.ibom.service.interfaces;

import java.util.List;

import com.fpt.ibom.dto.request.CreateMasterFileFormatRequest;
import com.fpt.ibom.dto.request.CreateMasterLanguageRequest;
import com.fpt.ibom.dto.request.CreateMasterProgrammingLanguagesRequest;
import com.fpt.ibom.dto.request.CreateMasterSenioritiesRequest;
import com.fpt.ibom.dto.request.CreateMasterSkillsRequest;
import com.fpt.ibom.dto.request.CreateMasterToolsRequest;
import com.fpt.ibom.dto.request.UpdateMasterLanguageRequest;
import com.fpt.ibom.dto.request.UpdateMasterProgrammingLanguagesRequest;
import com.fpt.ibom.dto.request.UpdateMasterSkillsRequest;
import com.fpt.ibom.dto.request.UpdateMasterToolsRequest;
import com.fpt.ibom.dto.response.CreateMasterFileFormatResponse;
import com.fpt.ibom.dto.response.CreateMasterLanguageResponse;
import com.fpt.ibom.dto.response.CreateMasterProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.CreateMasterSenioritiesResponse;
import com.fpt.ibom.dto.response.CreateMasterSkillsResponse;
import com.fpt.ibom.dto.response.CreateMasterToolsResponse;
import com.fpt.ibom.dto.response.GetMasterFileFormatsResponse;
import com.fpt.ibom.dto.response.GetMasterLanguageResponse;
import com.fpt.ibom.dto.response.GetMasterProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.GetMasterSenioritiesResponse;
import com.fpt.ibom.dto.response.GetMasterSkillsResponse;
import com.fpt.ibom.dto.response.GetMasterToolsResponse;
import com.fpt.ibom.dto.response.UpdateMasterLanguageResponse;
import com.fpt.ibom.dto.response.UpdateMasterProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.UpdateMasterSenioritiesResponse;
import com.fpt.ibom.dto.response.UpdateMasterSkillsResponse;
import com.fpt.ibom.dto.response.UpdateMasterToolsResponse;
import com.fpt.ibom.dto.response.*;
import com.fpt.ibom.dto.request.*;
public interface MasterDataService {

    CreateMasterSkillsResponse createMasterSkills(CreateMasterSkillsRequest request);
    CreateMasterLanguageResponse createMasterLanguages(CreateMasterLanguageRequest request);
    CreateMasterToolsResponse createMasterTools(CreateMasterToolsRequest request);
    CreateMasterProgrammingLanguagesResponse createMasterProgrammingLanguages(CreateMasterProgrammingLanguagesRequest request);
    CreateMasterFileFormatResponse createMasterFileFormats(CreateMasterFileFormatRequest request);
    CreateMasterSenioritiesResponse createMasterSeniorities(CreateMasterSenioritiesRequest request);

    List<GetMasterSkillsResponse> searchSkills(String search);
    List<GetMasterLanguageResponse> searchLanguages(String search);
    List<GetMasterToolsResponse> searchTools(String search);
    List<GetMasterProgrammingLanguagesResponse> searchProgrammingLanguages(String search);
    List<GetMasterSenioritiesResponse> searchSeniorities(String search);
    List<GetMasterFileFormatsResponse> searchFileFormats(String search);

    void deleteMasterSkills(Long id);
    void deleteMasterLanguages(Long id);
    void deleteMasterTools(Long id);
    void deleteMasterProgrammingLanguages(Long id);
    void deleteMasterSeniorities(Long id);
    void deleteMasterFileFormats(Long id);
    
    UpdateMasterToolsResponse updateMasterTools(Long id, UpdateMasterToolsRequest request);
    UpdateMasterProgrammingLanguagesResponse updateMasterProgrammingLanguages(Long id, UpdateMasterProgrammingLanguagesRequest request);
    UpdateMasterSkillsResponse updateMasterSkills(Long id, UpdateMasterSkillsRequest request);
    UpdateMasterLanguageResponse updateMasterLanguages(Long id, UpdateMasterLanguageRequest request);
    UpdateMasterSenioritiesResponse updateMasterSeniorities(Long id, UpdateMasterSenioritiesRequest request);
    UpdateMasterFileFormatsResponse updateMasterFileFormats(Long id, UpdateMasterFileFormatsRequest request);

}
