package com.grocery.app.payment.dto;

import com.grocery.app.payment.entity.PaymentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentWebhookRequest {
    @NotBlank
    private String transactionId;

    @NotNull
    private PaymentStatus status;
}
