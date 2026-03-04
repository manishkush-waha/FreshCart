package com.grocery.app.order.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.grocery.app.order.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
}
