package com.fpt.ibom.dto.request;


import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProfileRequest {
    @NotEmpty
    private String profileName;
    private String firstName;
    private String lastName;
    private String title;
    private int yoe;
    private String characteristic;
    private String technical;
    private Boolean confirmCreation;
}
