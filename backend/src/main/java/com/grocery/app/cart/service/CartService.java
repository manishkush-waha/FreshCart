package com.grocery.app.cart.service;

import com.grocery.app.cart.dto.AddCartItemRequest;
import com.grocery.app.cart.dto.CartItemResponse;
import com.grocery.app.cart.dto.CartResponse;
import com.grocery.app.cart.dto.UpdateCartItemRequest;
import com.grocery.app.cart.entity.Cart;
import com.grocery.app.cart.entity.CartItem;
import com.grocery.app.cart.repository.CartItemRepository;
import com.grocery.app.cart.repository.CartRepository;
import com.grocery.app.common.exception.BadRequestException;
import com.grocery.app.common.exception.ResourceNotFoundException;
import com.grocery.app.product.entity.Product;
import com.grocery.app.product.service.ProductService;
import com.grocery.app.user.entity.User;
import com.grocery.app.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductService productService;
    private final UserService userService;

    @Transactional(readOnly = true)
    public CartResponse getCurrentCart() {
        User user = userService.findCurrentUserEntity();
        Cart cart = getOrCreateCart(user);
        return toResponse(cart);
    }

    @Transactional
    public CartResponse addToCart(AddCartItemRequest request) {
        User user = userService.findCurrentUserEntity();
        Cart cart = getOrCreateCart(user);
        Product product = productService.findEntityById(request.getProductId());

        if (request.getQuantity() > product.getStock()) {
            throw new BadRequestException("Insufficient stock");
        }

        CartItem cartItem = cartItemRepository.findByCartAndProduct(cart, product).orElseGet(() -> {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(0);
            return newItem;
        });

        int updatedQty = cartItem.getQuantity() + request.getQuantity();
        if (updatedQty > product.getStock()) {
            throw new BadRequestException("Insufficient stock for requested quantity");
        }
        cartItem.setQuantity(updatedQty);
        cartItem.setPrice(resolveProductPrice(product));
        cartItemRepository.save(cartItem);

        return toResponse(getOrCreateCart(user));
    }

    @Transactional
    public CartResponse updateItem(UpdateCartItemRequest request) {
        User user = userService.findCurrentUserEntity();
        Cart cart = getOrCreateCart(user);

        CartItem cartItem = cartItemRepository.findById(request.getCartItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Cart item does not belong to current user");
        }

        if (request.getQuantity() > cartItem.getProduct().getStock()) {
            throw new BadRequestException("Insufficient stock");
        }

        cartItem.setQuantity(request.getQuantity());
        cartItemRepository.save(cartItem);

        return toResponse(cart);
    }

    @Transactional
    public CartResponse removeItem(Long cartItemId) {
        User user = userService.findCurrentUserEntity();
        Cart cart = getOrCreateCart(user);

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Cart item does not belong to current user");
        }

        cartItemRepository.delete(cartItem);
        return toResponse(cart);
    }

    @Transactional
    public void clearCart() {
        User user = userService.findCurrentUserEntity();
        Cart cart = getOrCreateCart(user);
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    @Transactional(readOnly = true)
    public Cart getOrCreateCurrentUserCart() {
        User user = userService.findCurrentUserEntity();
        return getOrCreateCart(user);
    }

    @Transactional
    public void clearCart(Cart cart) {
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    private Cart getOrCreateCart(User user) {
        return cartRepository.findByUser(user).orElseGet(() -> {
            Cart cart = new Cart();
            cart.setUser(user);
            return cartRepository.save(cart);
        });
    }

    private BigDecimal resolveProductPrice(Product product) {
        return product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getPrice();
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItemResponse> itemResponses = cart.getItems().stream().map(item -> CartItemResponse.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .productImage(item.getProduct().getImages().isEmpty() ? null : item.getProduct().getImages().get(0))
                .quantity(item.getQuantity())
                .price(item.getPrice())
                .subTotal(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .build()).toList();

        BigDecimal total = itemResponses.stream().map(CartItemResponse::getSubTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalItems = itemResponses.stream().mapToInt(CartItemResponse::getQuantity).sum();

        return CartResponse.builder()
                .id(cart.getId())
                .items(itemResponses)
                .totalAmount(total)
                .totalItems(totalItems)
                .build();
    }
}
