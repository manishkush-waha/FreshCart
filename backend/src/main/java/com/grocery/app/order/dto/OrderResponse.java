package com.grocery.app.order.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import com.grocery.app.order.entity.OrderStatus;
import com.grocery.app.payment.entity.PaymentStatus;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class OrderResponse {
    private Long id;
    private BigDecimal totalPrice;
    private OrderStatus status;
    private PaymentStatus paymentStatus;
    private Instant createdAt;
    private Long addressId;
    private List<OrderItemResponse> items;
}
