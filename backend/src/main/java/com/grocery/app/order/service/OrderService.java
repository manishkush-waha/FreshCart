package com.grocery.app.order.service;

import com.grocery.app.cart.entity.Cart;
import com.grocery.app.cart.entity.CartItem;
import com.grocery.app.cart.service.CartService;
import com.grocery.app.common.exception.BadRequestException;
import com.grocery.app.common.exception.ResourceNotFoundException;
import com.grocery.app.notification.service.NotificationService;
import com.grocery.app.order.dto.CreateOrderRequest;
import com.grocery.app.order.dto.OrderItemResponse;
import com.grocery.app.order.dto.OrderResponse;
import com.grocery.app.order.entity.Order;
import com.grocery.app.order.entity.OrderItem;
import com.grocery.app.order.entity.OrderStatus;
import com.grocery.app.order.repository.OrderRepository;
import com.grocery.app.payment.entity.PaymentStatus;
import com.grocery.app.product.entity.Product;
import com.grocery.app.product.repository.ProductRepository;
import com.grocery.app.security.SecurityUtils;
import com.grocery.app.user.entity.Address;
import com.grocery.app.user.entity.User;
import com.grocery.app.user.repository.AddressRepository;
import com.grocery.app.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final AddressRepository addressRepository;
    private final UserService userService;
    private final CartService cartService;
    private final ProductRepository productRepository;
    private final NotificationService notificationService;

    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {
        User user = userService.findCurrentUserEntity();
        Cart cart = cartService.getOrCreateCurrentUserCart();

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        Address address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Address does not belong to current user");
        }

        validateStockAndReserve(cart.getItems());

        Order order = new Order();
        order.setUser(user);
        order.setAddress(address);
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.PENDING);

        BigDecimal total = BigDecimal.ZERO;
        for (CartItem cartItem : cart.getItems()) {
            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(cartItem.getProduct());
            item.setQuantity(cartItem.getQuantity());
            item.setPrice(cartItem.getPrice());
            order.getItems().add(item);
            total = total.add(cartItem.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())));
        }

        order.setTotalPrice(total);
        Order saved = orderRepository.save(order);

        cartService.clearCart(cart);
        notificationService.sendOrderConfirmationEmail(user, saved);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getCurrentUserOrders() {
        User user = userService.findCurrentUserEntity();
        return orderRepository.findByUserOrderByCreatedAtDesc(user).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long id) {
        Order order = findEntityById(id);
        enforceOwnerOrAdmin(order);
        return toResponse(order);
    }

    @Transactional
    public OrderResponse cancelOrder(Long id) {
        Order order = findEntityById(id);
        enforceOwnerOrAdmin(order);

        if (order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order cannot be cancelled in current state");
        }

        order.setStatus(OrderStatus.CANCELLED);
        Order saved = orderRepository.save(order);
        return toResponse(saved);
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus status) {
        Order order = findEntityById(id);
        order.setStatus(status);
        Order saved = orderRepository.save(order);

        if (status == OrderStatus.SHIPPED || status == OrderStatus.OUT_FOR_DELIVERY) {
            notificationService.sendOrderShippedEmail(order.getUser(), saved);
        }

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Order findEntityById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    }

    private void validateStockAndReserve(List<CartItem> items) {
        for (CartItem cartItem : items) {
            Product product = cartItem.getProduct();
            if (cartItem.getQuantity() > product.getStock()) {
                throw new BadRequestException("Insufficient stock for product: " + product.getName());
            }
            product.setStock(product.getStock() - cartItem.getQuantity());
            productRepository.save(product);
        }
    }

    private void enforceOwnerOrAdmin(Order order) {
        String currentUsername = SecurityUtils.currentUsername();
        boolean isOwner = order.getUser().getEmail().equalsIgnoreCase(currentUsername);
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));

        if (!isOwner && !isAdmin) {
            throw new BadRequestException("Not authorized to access this order");
        }
    }

    public OrderResponse toResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream().map(item -> OrderItemResponse.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .quantity(item.getQuantity())
                .price(item.getPrice())
                .subTotal(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .build()).toList();

        return OrderResponse.builder()
                .id(order.getId())
                .totalPrice(order.getTotalPrice())
                .status(order.getStatus())
                .paymentStatus(order.getPaymentStatus())
                .createdAt(order.getCreatedAt())
                .addressId(order.getAddress() != null ? order.getAddress().getId() : null)
                .items(items)
                .build();
    }
}
