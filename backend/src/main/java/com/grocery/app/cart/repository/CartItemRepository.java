package com.grocery.app.cart.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.grocery.app.cart.entity.Cart;
import com.grocery.app.cart.entity.CartItem;
import com.grocery.app.product.entity.Product;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    Optional<CartItem> findByCartAndProduct(Cart cart, Product product);
}
