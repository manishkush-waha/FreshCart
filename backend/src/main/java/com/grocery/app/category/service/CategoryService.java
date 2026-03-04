package com.grocery.app.category.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.grocery.app.category.dto.CategoryRequest;
import com.grocery.app.category.dto.CategoryResponse;
import com.grocery.app.category.entity.Category;
import com.grocery.app.category.repository.CategoryRepository;
import com.grocery.app.common.exception.BadRequestException;
import com.grocery.app.common.exception.ResourceNotFoundException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll().stream().map(this::toResponse).toList();
    }

    public Category findEntityById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    public CategoryResponse create(CategoryRequest request) {
        categoryRepository.findByNameIgnoreCase(request.getName()).ifPresent(existing -> {
            throw new BadRequestException("Category already exists");
        });

        Category category = new Category();
        category.setName(request.getName());
        category.setImage(request.getImage());
        return toResponse(categoryRepository.save(category));
    }

    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = findEntityById(id);
        category.setName(request.getName());
        category.setImage(request.getImage());
        return toResponse(categoryRepository.save(category));
    }

    public void delete(Long id) {
        Category category = findEntityById(id);
        categoryRepository.delete(category);
    }

    private CategoryResponse toResponse(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .image(category.getImage())
                .build();
    }
}
