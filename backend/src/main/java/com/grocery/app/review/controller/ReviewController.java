package com.grocery.app.review.controller;

import com.grocery.app.common.dto.ApiResponse;
import com.grocery.app.review.dto.CreateReviewRequest;
import com.grocery.app.review.dto.ReviewResponse;
import com.grocery.app.review.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ApiResponse<ReviewResponse>> create(@Valid @RequestBody CreateReviewRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Review created", reviewService.createReview(request)));
    }

    @GetMapping("/product/{id}")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getByProduct(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getByProduct(id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        reviewService.deleteReview(id);
        return ResponseEntity.ok(ApiResponse.ok("Review deleted", null));
    }
}
