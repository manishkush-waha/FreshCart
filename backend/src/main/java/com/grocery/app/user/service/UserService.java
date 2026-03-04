package com.grocery.app.user.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.grocery.app.common.exception.ResourceNotFoundException;
import com.grocery.app.security.SecurityUtils;
import com.grocery.app.user.dto.AddressDto;
import com.grocery.app.user.dto.UpdateProfileRequest;
import com.grocery.app.user.dto.UserProfileResponse;
import com.grocery.app.user.entity.Address;
import com.grocery.app.user.entity.User;
import com.grocery.app.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public User findCurrentUserEntity() {
        String email = SecurityUtils.currentUsername();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile() {
        User user = findCurrentUserEntity();
        return toProfileResponse(user);
    }

    @Transactional
    public UserProfileResponse updateProfile(UpdateProfileRequest request) {
        User user = findCurrentUserEntity();
        user.setName(request.getName());
        user.setPhone(request.getPhone());

        user.getAddresses().clear();
        if (request.getAddresses() != null) {
            for (AddressDto addressDto : request.getAddresses()) {
                Address address = new Address();
                address.setUser(user);
                address.setStreet(addressDto.getStreet());
                address.setCity(addressDto.getCity());
                address.setState(addressDto.getState());
                address.setZip(addressDto.getZip());
                address.setCountry(addressDto.getCountry());
                user.getAddresses().add(address);
            }
        }

        User saved = userRepository.save(user);
        return toProfileResponse(saved);
    }

    private UserProfileResponse toProfileResponse(User user) {
        List<AddressDto> addresses = new ArrayList<>();
        for (Address address : user.getAddresses()) {
            AddressDto dto = new AddressDto();
            dto.setId(address.getId());
            dto.setStreet(address.getStreet());
            dto.setCity(address.getCity());
            dto.setState(address.getState());
            dto.setZip(address.getZip());
            dto.setCountry(address.getCountry());
            addresses.add(dto);
        }

        return UserProfileResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .addresses(addresses)
                .build();
    }
}
