package com.grocery.app.review.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.grocery.app.product.entity.Product;
import com.grocery.app.review.entity.Review;
import com.grocery.app.user.entity.User;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductOrderByCreatedAtDesc(Product product);

    Optional<Review> findByProductAndUser(Product product, User user);
}
