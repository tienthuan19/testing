package com.fpt.ibom.mapper;

import java.util.List;

import com.fpt.ibom.dto.response.CertificateResponse;
import com.fpt.ibom.dto.response.EducationResponse;
import com.fpt.ibom.dto.response.ProfileLanguageResponse;
import com.fpt.ibom.dto.response.ProfileSkillsResponse;
import com.fpt.ibom.dto.response.ProjectProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.ProjectResponse;
import com.fpt.ibom.dto.response.ProjectToolsResponse;
import com.fpt.ibom.dto.response.ViewProfileResponse;
import com.fpt.ibom.entity.Certificate;
import com.fpt.ibom.entity.Education;
import com.fpt.ibom.entity.Profile;
import com.fpt.ibom.entity.ProfileLanguage;
import com.fpt.ibom.entity.ProfileSkills;
import com.fpt.ibom.entity.Project;
import com.fpt.ibom.entity.ProjectProgrammingLanguages;
import com.fpt.ibom.entity.ProjectTools;

public class ProfileMapper {
    
        public static ViewProfileResponse mapToResponse(Profile profile) {

                return ViewProfileResponse.builder()
                        .id(profile.getId())
                        .firstname(profile.getFirstname())
                        .lastname(profile.getLastname())
                        .title(profile.getTitle())
                        .yearsOfExperience(profile.getYearsOfExperience())
                        .characteristicDescription(profile.getCharacteristicDescription())
                        .technicalDescription(profile.getTechnicalDescription())
                        .hasPreviewed(profile.getHasPreviewed())
                        .skills(mapSkills(profile.getSkills()))

                        .certificates(mapCertificates(profile.getCertificates()))

                        .educations(mapEducations(profile.getEducations()))

                        .projects(mapProjects(profile.getProjects()))

                        .languages(mapLanguages(profile.getLanguages()))

                        .build();
        }

        // ================= SKILLS =================
        private static List<ProfileSkillsResponse> mapSkills(List<ProfileSkills> skills) {
                if (skills == null) return List.of();

                return skills.stream()
                        .map(ps -> ProfileSkillsResponse.builder()
                                .profileSkillId(ps.getId())
                                .skillId(ps.getSkill().getId())
                                .skillName(ps.getSkill().getName())
                                .experienceYears(ps.getExperienceYears())
                                .lastUsed(ps.getLastUsed())
                                .build())
                        .toList();
        }

        // ================= CERTIFICATES =================
        private static List<CertificateResponse> mapCertificates(List<Certificate> certs) {
                if (certs == null) return List.of();

                return certs.stream()
                        .map(c -> CertificateResponse.builder()
                                .certID(c.getId())
                                .name(c.getName())
                                .issueDate(c.getDateObtained())
                                .build())
                        .toList();
        }

        // ================= EDUCATIONS =================
        private static List<EducationResponse> mapEducations(List<Education> edus) {
                if (edus == null) return List.of();

                return edus.stream()
                        .map(e -> EducationResponse.builder()
                                .eduId(e.getId())
                                .schoolname(e.getSchoolName())
                                .degree(e.getDegree())
                                .fieldOfStudy(e.getFieldOfStudy())
                                .isCompleted(e.getIsCompleted())
                                .startDate(e.getStartDate())
                                .endDate(e.getEndDate())
                                .build())
                        .toList();
        }

        // ================= PROJECTS =================
        private static List<ProjectResponse> mapProjects(List<Project> projects) {
                if (projects == null) return List.of();
                return projects.stream()
                        .map(p -> ProjectResponse.builder()
                                .projId(p.getId())
                                .name(p.getName())
                                .description(p.getDescription())
                                .isCompleted(p.getIsCompleted())
                                .startDate(p.getStartDate())
                                .endDate(p.getEndDate())
                                .position(p.getPosition())
                                .teamSize(p.getTeamSize())
                                .responsibilities(p.getResponsibilities())
                                .programmingLanguages(mapProgrammingLanguages(p.getProgrammingLanguages()))
                                .tools(mapTools(p.getTools()))
                                .build())
                        .toList();
        }
        private static List<ProjectProgrammingLanguagesResponse> mapProgrammingLanguages(List<ProjectProgrammingLanguages> projectProgrammingLanguages) {
                if (projectProgrammingLanguages == null) return List.of();
                return projectProgrammingLanguages.stream()
                        .map(pl -> ProjectProgrammingLanguagesResponse.builder()
                                .id(pl.getId())
                                .programmingLanguagesId(pl.getProgrammingLanguages() != null ? pl.getProgrammingLanguages().getId() : null)
                                .name(pl.getProgrammingLanguages() != null ? pl.getProgrammingLanguages().getName() : null)
                                .build())
                        .toList();
        }
        private static List<ProjectToolsResponse> mapTools(List<ProjectTools> projectTools) {
                if (projectTools == null) return List.of();
                return projectTools.stream()
                        .map(pt -> ProjectToolsResponse.builder()
                                .id(pt.getId())
                                .ToolsId(pt.getTools() != null ? pt.getTools().getId() : null)
                                .name(pt.getTools() != null ? pt.getTools().getName() : null)
                                .build())
                        .toList();
        }




        // ================= LANGUAGES =================
        
                private static List<ProfileLanguageResponse> mapLanguages(List<ProfileLanguage> langs) {
                if (langs == null) return List.of();

                return langs.stream()
                        .map(l -> ProfileLanguageResponse.builder()
                                .profileLangId(l.getId())
                                .langId(l.getLanguage().getId())
                                .name(l.getLanguage() != null ? l.getLanguage().getName() : null)
                                .level(l.getLevel().name())
                                .build())
                        .toList();
                }


}
