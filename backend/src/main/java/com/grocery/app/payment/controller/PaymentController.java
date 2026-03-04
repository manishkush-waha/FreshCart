package com.grocery.app.payment.controller;

import com.grocery.app.common.dto.ApiResponse;
import com.grocery.app.payment.dto.CreatePaymentRequest;
import com.grocery.app.payment.dto.PaymentResponse;
import com.grocery.app.payment.dto.PaymentWebhookRequest;
import com.grocery.app.payment.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<PaymentResponse>> create(@Valid @RequestBody CreatePaymentRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Payment initiated", paymentService.createPayment(request)));
    }

    @PostMapping("/webhook")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PaymentResponse>> webhook(@Valid @RequestBody PaymentWebhookRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Payment webhook processed", paymentService.webhook(request)));
    }

    @GetMapping("/status/{id}")
    public ResponseEntity<ApiResponse<PaymentResponse>> status(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.getPaymentStatus(id)));
    }
}
