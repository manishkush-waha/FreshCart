package com.grocery.app.admin.service;

import com.grocery.app.admin.dto.AnalyticsResponse;
import com.grocery.app.order.dto.OrderResponse;
import com.grocery.app.order.entity.Order;
import com.grocery.app.order.entity.OrderItem;
import com.grocery.app.order.entity.OrderStatus;
import com.grocery.app.order.repository.OrderRepository;
import com.grocery.app.order.service.OrderService;
import com.grocery.app.product.repository.ProductRepository;
import com.grocery.app.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OrderService orderService;

    @Transactional(readOnly = true)
    public AnalyticsResponse getAnalytics() {
        long totalUsers = userRepository.count();
        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();

        List<Order> allOrders = orderRepository.findAll();
        double totalRevenue = allOrders.stream()
                .filter(order -> order.getStatus() != OrderStatus.CANCELLED)
                .map(Order::getTotalPrice)
                .mapToDouble(value -> value.doubleValue())
                .sum();

        List<AnalyticsResponse.DailySalesPoint> dailySales = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now(ZoneOffset.UTC).minusDays(i);
            Instant start = date.atStartOfDay().toInstant(ZoneOffset.UTC);
            Instant end = date.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);

            BigDecimal revenue = orderRepository.revenueForRange(start, end);
            dailySales.add(AnalyticsResponse.DailySalesPoint.builder()
                    .date(date.toString())
                    .revenue(revenue.doubleValue())
                    .build());
        }

        Map<Long, AnalyticsResponse.TopProductPoint> productStats = new HashMap<>();
        for (Order order : allOrders) {
            for (OrderItem item : order.getItems()) {
                productStats.compute(item.getProduct().getId(), (key, existing) -> {
                    if (existing == null) {
                        return AnalyticsResponse.TopProductPoint.builder()
                                .productId(item.getProduct().getId())
                                .productName(item.getProduct().getName())
                                .quantitySold(item.getQuantity())
                                .build();
                    }
                    existing.setQuantitySold(existing.getQuantitySold() + item.getQuantity());
                    return existing;
                });
            }
        }

        List<AnalyticsResponse.TopProductPoint> topProducts = productStats.values().stream()
                .sorted(Comparator.comparingLong(AnalyticsResponse.TopProductPoint::getQuantitySold).reversed())
                .limit(10)
                .toList();

        return AnalyticsResponse.builder()
                .totalUsers(totalUsers)
                .totalProducts(totalProducts)
                .totalOrders(totalOrders)
                .totalRevenue(totalRevenue)
                .dailySales(dailySales)
                .topProducts(topProducts)
                .build();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream()
                .sorted(Comparator.comparing(Order::getCreatedAt).reversed())
                .map(orderService::toResponse)
                .toList();
    }
}
