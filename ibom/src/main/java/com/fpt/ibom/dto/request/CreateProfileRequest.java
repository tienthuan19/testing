package com.fpt.ibom.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProfileRequest {
    String profileName;
    String firstName;
    String lastName;
    String title;
    int yoe;
    String characteristic;
    String technical;
}
