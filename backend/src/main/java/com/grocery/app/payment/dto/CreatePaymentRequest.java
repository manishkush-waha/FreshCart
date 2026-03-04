package com.grocery.app.payment.dto;

import com.grocery.app.payment.entity.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreatePaymentRequest {
    @NotNull
    private Long orderId;

    @NotNull
    private PaymentMethod method;
}
