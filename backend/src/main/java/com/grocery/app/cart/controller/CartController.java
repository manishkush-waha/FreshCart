package com.grocery.app.cart.controller;

import com.grocery.app.cart.dto.AddCartItemRequest;
import com.grocery.app.cart.dto.CartResponse;
import com.grocery.app.cart.dto.UpdateCartItemRequest;
import com.grocery.app.cart.service.CartService;
import com.grocery.app.common.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart() {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getCurrentCart()));
    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<CartResponse>> addToCart(@Valid @RequestBody AddCartItemRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Added to cart", cartService.addToCart(request)));
    }

    @PutMapping("/update")
    public ResponseEntity<ApiResponse<CartResponse>> updateCart(@Valid @RequestBody UpdateCartItemRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Cart updated", cartService.updateItem(request)));
    }

    @DeleteMapping("/remove/{id}")
    public ResponseEntity<ApiResponse<CartResponse>> removeCartItem(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Cart item removed", cartService.removeItem(id)));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearCart() {
        cartService.clearCart();
        return ResponseEntity.ok(ApiResponse.ok("Cart cleared", null));
    }
}
