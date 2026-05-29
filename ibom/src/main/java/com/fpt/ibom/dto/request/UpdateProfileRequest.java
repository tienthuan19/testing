package com.fpt.ibom.dto.request;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String firstName;
    private String lastName;
    private String title;
    private Integer yearsOfExperience;
    private String characteristicDescription;
    private String technicalDescription;
}
