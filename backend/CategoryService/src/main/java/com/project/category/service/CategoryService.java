package com.project.category.service;

import com.project.category.entity.*;
import com.project.category.exception.CategoryNotFoundException;
import com.project.category.feign.ProductClient;
import com.project.category.repo.CategoryRepo;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.*;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class CategoryService implements CategoryServiceInterface {

    private final CategoryRepo repo;
    private final ProductClient client;

    public CategoryService(CategoryRepo repo, ProductClient client) {
        this.repo = repo;
        this.client = client;
    }

    @Override
    @CacheEvict(value = {"categories", "categoriesWithProducts", "categoryByName"}, allEntries = true)
    public ResponseEntity<CategoryEntity> addCategory(CategoryEntity category) {
        CategoryEntity saved = repo.save(category);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @Override
    @Cacheable("categories")
    public ResponseEntity<List<CategoryEntity>> getAllCategories() {
        List<CategoryEntity> list = repo.findAll();
        if (list.isEmpty()) {
            throw new CategoryNotFoundException("No categories available.");
        }
        return ResponseEntity.ok(list);
    }

    @Override
    @CacheEvict(value = {"categories", "categoriesWithProducts", "categoryByName"}, allEntries = true)
    public ResponseEntity<CategoryEntity> updateCategory(int id, CategoryEntity updatedCategory) {
        CategoryEntity existing = repo.findById(id)
                .orElseThrow(() -> new CategoryNotFoundException("Category not found with id: " + id));

        existing.setCategoryName(updatedCategory.getCategoryName());
        existing.setCategoryDescription(updatedCategory.getCategoryDescription());

        return ResponseEntity.ok(repo.save(existing));
    }

    @Override
    @CacheEvict(value = {"categories", "categoriesWithProducts", "categoryByName"}, allEntries = true)
    public ResponseEntity<String> deleteCategory(int id) {
        if (!repo.existsById(id)) {
            throw new CategoryNotFoundException("Cannot delete. Category not found with id: " + id);
        }
        repo.deleteById(id);
        return ResponseEntity.ok("Category deleted with id: " + id);
    }

    @Override
    @Cacheable("categoriesWithProducts")
    public ResponseEntity<List<CategoryWithProductsDTO>> getAllCategoriesWithProducts() {
        List<CategoryEntity> categories = repo.findAll();
        if (categories.isEmpty()) {
            throw new CategoryNotFoundException("No categories found for product mapping.");
        }

        List<CategoryWithProductsDTO> result = new ArrayList<>();
        for (CategoryEntity category : categories) {
            CategoryWithProductsDTO dto = new CategoryWithProductsDTO();
            dto.setCategoryId(category.getCategoryId());
            dto.setCategoryName(category.getCategoryName());
            dto.setCategoryDescription(category.getCategoryDescription());

            try {
                List<ProductDTO> products = client.getProductsByCategory(category.getCategoryName());
                dto.setProducts(products);
            } catch (Exception e) {
                dto.setProducts(new ArrayList<>());
            }

            result.add(dto);
        }

        return ResponseEntity.ok(result);
    }

    @Override
    @Cacheable(value = "categoryByName", key = "#categoryName")
    public ResponseEntity<CategoryEntity> getCategoryByName(String categoryName) {
        CategoryEntity category = repo.findByCategoryName(categoryName)
                .orElseThrow(() -> new CategoryNotFoundException(
                        "Category not found with name: " + categoryName
                ));
        return ResponseEntity.ok(category);
    }

    @Override
    @Cacheable("categories")
    public ResponseEntity<List<CategoryEntity>> getallcategory() {
        return ResponseEntity.ok(repo.findAll());
    }
}
