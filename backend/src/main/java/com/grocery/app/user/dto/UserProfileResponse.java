package com.grocery.app.user.dto;

import java.time.Instant;
import java.util.List;

import com.grocery.app.user.entity.Role;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserProfileResponse {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private Role role;
    private Instant createdAt;
    private List<AddressDto> addresses;
}
