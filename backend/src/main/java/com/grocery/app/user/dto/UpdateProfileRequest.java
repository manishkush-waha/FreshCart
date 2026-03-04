package com.grocery.app.user.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateProfileRequest {
    @NotBlank
    private String name;

    @NotBlank
    private String phone;

    @Valid
    private List<AddressDto> addresses;
}
