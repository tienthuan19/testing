package com.fpt.ibom.dto.response;

import java.util.List;
import java.util.UUID;

import lombok.Builder;
import lombok.Data;


@Data
@Builder
public class ViewProfileResponse {
    
    private UUID id;
    private String firstname;
    private String lastname;
    private String title;
    private Integer yearsOfExperience;

    private String characteristicDescription;
    private String technicalDescription;
    private boolean hasPreviewed;
    private List<CertificateResponse> certificates;
    private List<EducationResponse> educations;
    private List<ProfileLanguageResponse> languages;
    private List<ProfileSkillsResponse> skills;
    private List<ProjectResponse> projects;

}
