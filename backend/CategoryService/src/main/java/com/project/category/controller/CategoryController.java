package com.project.category.controller;

import com.project.category.entity.CategoryEntity;
import com.project.category.entity.CategoryWithProductsDTO;
import com.project.category.service.CategoryService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Category Controller", description = "Manage product categories and fetch categories with their products")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @Operation(summary = "Add a new category")
    @PostMapping("/admin/add")
    public ResponseEntity<CategoryEntity> addCategory(@RequestBody CategoryEntity category) {
        return categoryService.addCategory(category);
    }

    @Operation(summary = "Get all categories")
    @GetMapping("/admin/all")
    public ResponseEntity<List<CategoryEntity>> getAllCategories() {
        return categoryService.getAllCategories();
    }

    @Operation(summary = "Update a category by ID")
    @PutMapping("/admin/update/{id}")
    public ResponseEntity<CategoryEntity> updateCategory(
            @PathVariable int id,
            @RequestBody CategoryEntity updatedCategory) {
        return categoryService.updateCategory(id, updatedCategory);
    }
    @GetMapping("/allcategory")
    	public ResponseEntity<List<CategoryEntity>> allcat(){
    	return categoryService.getAllCategories();
    }
    @Operation(summary = "Delete a category by ID")
    @DeleteMapping("/admin/delete/{id}")
    public ResponseEntity<String> deleteCategory(@PathVariable int id) {
        return categoryService.deleteCategory(id);
    }

    @Operation(summary = "Get all categories with their products")
    @GetMapping("/all-with-products")
    public ResponseEntity<List<CategoryWithProductsDTO>> getAllCategoriesWithProducts() {
        return categoryService.getAllCategoriesWithProducts();
    }
    @Operation(summary = "Get category by name")
    @GetMapping("/by-name/{name}")
    public ResponseEntity<CategoryEntity> getCategoryByName(@PathVariable String name) {
        return categoryService.getCategoryByName(name);
    }

}
