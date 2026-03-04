package com.grocery.app.product.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import com.grocery.app.category.entity.Category;
import com.grocery.app.category.service.CategoryService;
import com.grocery.app.common.dto.PagedResponse;
import com.grocery.app.common.exception.BadRequestException;
import com.grocery.app.common.exception.ResourceNotFoundException;
import com.grocery.app.product.dto.ProductRequest;
import com.grocery.app.product.dto.ProductResponse;
import com.grocery.app.product.entity.Product;
import com.grocery.app.product.repository.ProductRepository;
import com.grocery.app.product.specification.ProductSpecification;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryService categoryService;

    @Cacheable(value = "products", key = "#page + '-' + #size + '-' + #sortBy + '-' + #sortDir + '-' + #categoryId + '-' + #q + '-' + #minPrice + '-' + #maxPrice + '-' + #inStock")
    public PagedResponse<ProductResponse> listProducts(int page, int size, String sortBy, String sortDir,
            Long categoryId, String q, BigDecimal minPrice, BigDecimal maxPrice, Boolean inStock) {

        Sort sort = Sort.by(Sort.Direction.fromString(sortDir), sortBy);
        PageRequest pageRequest = PageRequest.of(page, size, sort);

        Specification<Product> specification = Specification
                .where(ProductSpecification.hasCategory(categoryId))
                .and(ProductSpecification.textSearch(q))
                .and(ProductSpecification.priceBetween(minPrice, maxPrice))
                .and(ProductSpecification.inStock(inStock));

        Page<Product> result = productRepository.findAll(specification, pageRequest);

        return PagedResponse.<ProductResponse>builder()
                .content(result.getContent().stream().map(this::toResponse).toList())
                .page(result.getNumber())
                .size(result.getSize())
                .totalElements(result.getTotalElements())
                .totalPages(result.getTotalPages())
                .last(result.isLast())
                .build();
    }

    public ProductResponse getProduct(Long id) {
        return toResponse(findEntityById(id));
    }

    public PagedResponse<ProductResponse> getProductsByCategory(Long categoryId, int page, int size, String sortBy, String sortDir) {
        return listProducts(page, size, sortBy, sortDir, categoryId, null, null, null, true);
    }

    public PagedResponse<ProductResponse> searchProducts(String query, int page, int size) {
        return listProducts(page, size, "createdAt", "desc", null, query, null, null, true);
    }

    public List<ProductResponse> relatedProducts(Long productId) {
        Product product = findEntityById(productId);
        return productRepository.findTop10ByCategoryAndIdNot(product.getCategory(), product.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ProductResponse> frequentlyBoughtTogether(Long productId) {
        findEntityById(productId);
        return productRepository.findFrequentlyBoughtTogether(productId, Pageable.ofSize(10))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @CacheEvict(value = "products", allEntries = true)
    public ProductResponse createProduct(ProductRequest request) {
        validatePrice(request);
        Category category = categoryService.findEntityById(request.getCategoryId());

        Product product = new Product();
        applyRequest(product, request, category);
        return toResponse(productRepository.save(product));
    }

    @CacheEvict(value = "products", allEntries = true)
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        validatePrice(request);
        Product product = findEntityById(id);
        Category category = categoryService.findEntityById(request.getCategoryId());

        applyRequest(product, request, category);
        return toResponse(productRepository.save(product));
    }

    @CacheEvict(value = "products", allEntries = true)
    public void deleteProduct(Long id) {
        Product product = findEntityById(id);
        productRepository.delete(product);
    }

    public Product findEntityById(Long id) {
        return productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
    }

    private void applyRequest(Product product, ProductRequest request, Category category) {
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountPrice(request.getDiscountPrice());
        product.setStock(request.getStock());
        product.setCategory(category);
        product.setImages(request.getImages() == null ? List.of() : request.getImages());
        product.setBrand(request.getBrand());
        product.setUnit(request.getUnit());
    }

    private void validatePrice(ProductRequest request) {
        if (request.getDiscountPrice() != null && request.getDiscountPrice().compareTo(request.getPrice()) > 0) {
            throw new BadRequestException("Discount price cannot be greater than product price");
        }
    }

    public ProductResponse toResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .discountPrice(product.getDiscountPrice())
                .stock(product.getStock())
                .categoryId(product.getCategory().getId())
                .categoryName(product.getCategory().getName())
                .images(product.getImages())
                .brand(product.getBrand())
                .unit(product.getUnit())
                .rating(product.getRating())
                .createdAt(product.getCreatedAt())
                .build();
    }
}
