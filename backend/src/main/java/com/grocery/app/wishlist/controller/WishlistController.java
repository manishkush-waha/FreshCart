package com.grocery.app.wishlist.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.grocery.app.common.dto.ApiResponse;
import com.grocery.app.wishlist.dto.WishlistItemResponse;
import com.grocery.app.wishlist.service.WishlistService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<WishlistItemResponse>>> getWishlist() {
        return ResponseEntity.ok(ApiResponse.ok(wishlistService.getWishlist()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<List<WishlistItemResponse>>> addToWishlist(@RequestParam Long productId) {
        return ResponseEntity.ok(ApiResponse.ok("Added to wishlist", wishlistService.addToWishlist(productId)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<List<WishlistItemResponse>>> removeFromWishlist(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Removed from wishlist", wishlistService.removeFromWishlist(id)));
    }
}
