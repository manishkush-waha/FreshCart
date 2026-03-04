package com.grocery.app.user.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.grocery.app.user.entity.Address;
import com.grocery.app.user.entity.User;

public interface AddressRepository extends JpaRepository<Address, Long> {
    List<Address> findByUser(User user);
}
