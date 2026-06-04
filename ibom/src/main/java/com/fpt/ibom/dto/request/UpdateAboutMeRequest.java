package com.fpt.ibom.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateAboutMeRequest {
    @NotBlank(message = "First name is required")
    @Size(max = 100, message = "Maximum 100 characters.")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100, message = "Maximum 100 characters.")
    private String lastName;

    @NotBlank(message = "Title is required")
    @Size(max = 100, message = "Maximum 100 characters.")
    private String title;

    @NotNull(message = "Years of experience is required")
    @Min(value = 0, message = "Years of experience cannot be negative")
    private Integer yearsOfExperience;

    @NotBlank(message = "Characteristic description is required")
    @Size(max = 4000, message = "Maximum 4000 characters.")
    private String characteristicDescription;

    @NotBlank(message = "Technical description is required")
    @Size(max = 4000, message = "Maximum 4000 characters.")
    private String technicalDescription;
}
