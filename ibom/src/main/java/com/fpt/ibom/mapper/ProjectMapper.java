package com.fpt.ibom.mapper;

import java.util.List;

import com.fpt.ibom.dto.response.ProjectProgrammingLanguagesResponse;
import com.fpt.ibom.dto.response.ProjectToolsResponse;
import com.fpt.ibom.entity.ProjectProgrammingLanguages;
import com.fpt.ibom.entity.ProjectTools;

public class ProjectMapper {
    public static List<ProjectToolsResponse> mapTools(List<ProjectTools> tools) {
        if (tools == null) return List.of();

        return tools.stream()
                .map(tool -> ProjectToolsResponse.builder()
                        .id(tool.getId())
                        .name(tool.getProject().getName())
                        .build())
                .toList();
    }
    
    public static List<ProjectProgrammingLanguagesResponse> mapLanguages(List<ProjectProgrammingLanguages> langs) {
        if (langs == null) return List.of();

        return langs.stream()
                .map(lang -> ProjectProgrammingLanguagesResponse.builder()
                        .id(lang.getId())
                        .name(lang.getProgrammingLanguages().getName())
                        .build())
                .toList();
    }

}
