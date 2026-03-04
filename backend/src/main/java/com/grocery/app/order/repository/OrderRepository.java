package com.grocery.app.order.repository;

import java.time.Instant;
import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.grocery.app.order.entity.Order;
import com.grocery.app.user.entity.User;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserOrderByCreatedAtDesc(User user);

    @Query("select coalesce(sum(o.totalPrice), 0) from CustomerOrder o where o.createdAt >= :start and o.createdAt < :end")
    BigDecimal revenueForRange(@Param("start") Instant start, @Param("end") Instant end);
}
