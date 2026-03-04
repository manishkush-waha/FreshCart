package com.grocery.app.review.service;

import java.util.List;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.grocery.app.common.exception.BadRequestException;
import com.grocery.app.common.exception.ResourceNotFoundException;
import com.grocery.app.product.entity.Product;
import com.grocery.app.product.repository.ProductRepository;
import com.grocery.app.product.service.ProductService;
import com.grocery.app.review.dto.CreateReviewRequest;
import com.grocery.app.review.dto.ReviewResponse;
import com.grocery.app.review.entity.Review;
import com.grocery.app.review.repository.ReviewRepository;
import com.grocery.app.user.entity.User;
import com.grocery.app.user.service.UserService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductService productService;
    private final ProductRepository productRepository;
    private final UserService userService;

    @Transactional
    public ReviewResponse createReview(CreateReviewRequest request) {
        User user = userService.findCurrentUserEntity();
        Product product = productService.findEntityById(request.getProductId());

        reviewRepository.findByProductAndUser(product, user).ifPresent(existing -> {
            throw new BadRequestException("You have already reviewed this product");
        });

        Review review = new Review();
        review.setProduct(product);
        review.setUser(user);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        Review saved = reviewRepository.save(review);
        refreshProductRating(product);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getByProduct(Long productId) {
        Product product = productService.findEntityById(productId);
        return reviewRepository.findByProductOrderByCreatedAtDesc(product).stream().map(this::toResponse).toList();
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        User user = userService.findCurrentUserEntity();
        boolean isOwner = review.getUser().getId().equals(user.getId());
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));

        if (!isOwner && !isAdmin) {
            throw new BadRequestException("Not authorized to delete this review");
        }

        Product product = review.getProduct();
        reviewRepository.delete(review);
        refreshProductRating(product);
    }

    private void refreshProductRating(Product product) {
        List<Review> reviews = reviewRepository.findByProductOrderByCreatedAtDesc(product);
        double average = reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
        product.setRating(average);
        productRepository.save(product);
    }

    private ReviewResponse toResponse(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .userId(review.getUser().getId())
                .userName(review.getUser().getName())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
