package com.grocery.app.payment.service;

import com.grocery.app.common.exception.BadRequestException;
import com.grocery.app.common.exception.ResourceNotFoundException;
import com.grocery.app.order.entity.Order;
import com.grocery.app.order.entity.OrderStatus;
import com.grocery.app.order.service.OrderService;
import com.grocery.app.payment.dto.CreatePaymentRequest;
import com.grocery.app.payment.dto.PaymentResponse;
import com.grocery.app.payment.dto.PaymentWebhookRequest;
import com.grocery.app.payment.entity.Payment;
import com.grocery.app.payment.entity.PaymentStatus;
import com.grocery.app.payment.repository.PaymentRepository;
import com.grocery.app.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderService orderService;

    @Transactional
    public PaymentResponse createPayment(CreatePaymentRequest request) {
        Order order = orderService.findEntityById(request.getOrderId());
        enforceOwnerOrAdmin(order);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setMethod(request.getMethod());
        payment.setStatus(PaymentStatus.PENDING);
        payment.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase());

        Payment saved = paymentRepository.save(payment);
        return toResponse(saved);
    }

    @Transactional
    public PaymentResponse webhook(PaymentWebhookRequest request) {
        Payment payment = paymentRepository.findByTransactionId(request.getTransactionId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        payment.setStatus(request.getStatus());
        Payment saved = paymentRepository.save(payment);

        Order order = payment.getOrder();
        order.setPaymentStatus(saved.getStatus());
        if (saved.getStatus() == PaymentStatus.SUCCESS && order.getStatus() == OrderStatus.PENDING) {
            order.setStatus(OrderStatus.CONFIRMED);
        }

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PaymentResponse getPaymentStatus(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        enforceOwnerOrAdmin(payment.getOrder());
        return toResponse(payment);
    }

    private void enforceOwnerOrAdmin(Order order) {
        String currentUsername = SecurityUtils.currentUsername();
        boolean isOwner = order.getUser().getEmail().equalsIgnoreCase(currentUsername);
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));

        if (!isOwner && !isAdmin) {
            throw new BadRequestException("Not authorized to access this payment");
        }
    }

    private PaymentResponse toResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .orderId(payment.getOrder().getId())
                .method(payment.getMethod())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .build();
    }
}
