package com.grocery.app.wishlist.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.grocery.app.common.exception.BadRequestException;
import com.grocery.app.common.exception.ResourceNotFoundException;
import com.grocery.app.product.entity.Product;
import com.grocery.app.product.service.ProductService;
import com.grocery.app.user.entity.User;
import com.grocery.app.user.service.UserService;
import com.grocery.app.wishlist.dto.WishlistItemResponse;
import com.grocery.app.wishlist.entity.WishlistItem;
import com.grocery.app.wishlist.repository.WishlistItemRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final UserService userService;
    private final ProductService productService;

    @Transactional(readOnly = true)
    public List<WishlistItemResponse> getWishlist() {
        User user = userService.findCurrentUserEntity();
        return wishlistItemRepository.findByUserOrderByCreatedAtDesc(user).stream().map(this::toResponse).toList();
    }

    @Transactional
    public List<WishlistItemResponse> addToWishlist(Long productId) {
        User user = userService.findCurrentUserEntity();
        Product product = productService.findEntityById(productId);

        wishlistItemRepository.findByUserAndProduct(user, product).ifPresent(existing -> {
            throw new BadRequestException("Product already in wishlist");
        });

        WishlistItem item = new WishlistItem();
        item.setUser(user);
        item.setProduct(product);
        wishlistItemRepository.save(item);

        return getWishlist();
    }

    @Transactional
    public List<WishlistItemResponse> removeFromWishlist(Long wishlistItemId) {
        User user = userService.findCurrentUserEntity();
        WishlistItem item = wishlistItemRepository.findById(wishlistItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found"));

        if (!item.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Wishlist item does not belong to current user");
        }

        wishlistItemRepository.delete(item);
        return getWishlist();
    }

    private WishlistItemResponse toResponse(WishlistItem item) {
        Product product = item.getProduct();
        return WishlistItemResponse.builder()
                .id(item.getId())
                .productId(product.getId())
                .productName(product.getName())
                .productImage(product.getImages().isEmpty() ? null : product.getImages().get(0))
                .price(product.getPrice())
                .discountPrice(product.getDiscountPrice())
                .build();
    }
}
