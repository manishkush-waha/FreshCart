package com.grocery.app.product.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ProductResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private BigDecimal discountPrice;
    private Integer stock;
    private Long categoryId;
    private String categoryName;
    private List<String> images;
    private String brand;
    private String unit;
    private Double rating;
    private Instant createdAt;
}
