package com.grocery.app.payment.dto;

import com.grocery.app.payment.entity.PaymentMethod;
import com.grocery.app.payment.entity.PaymentStatus;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PaymentResponse {
    private Long id;
    private Long orderId;
    private PaymentMethod method;
    private PaymentStatus status;
    private String transactionId;
}
