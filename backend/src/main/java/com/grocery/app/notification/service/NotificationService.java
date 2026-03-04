package com.grocery.app.notification.service;

import com.grocery.app.order.entity.Order;
import com.grocery.app.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final JavaMailSender mailSender;

    public void sendRegistrationEmail(User user) {
        sendEmail(user.getEmail(), "Welcome to Grocery App", "Hi " + user.getName() + ", your account is created.");
    }

    public void sendOrderConfirmationEmail(User user, Order order) {
        sendEmail(user.getEmail(),
                "Order Confirmed #" + order.getId(),
                "Your order has been placed successfully. Current status: " + order.getStatus());
    }

    public void sendOrderShippedEmail(User user, Order order) {
        sendEmail(user.getEmail(),
                "Order Shipped #" + order.getId(),
                "Your order status is updated to " + order.getStatus());
    }

    private void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception ex) {
            log.warn("Email sending failed for {}: {}", to, ex.getMessage());
        }
    }
}
