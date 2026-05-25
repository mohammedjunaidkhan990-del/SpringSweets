package com.project.category.service;

import com.project.category.entity.CategoryEntity;
import com.project.category.entity.CategoryWithProductsDTO;
import org.springframework.http.ResponseEntity;
import java.util.List;

public interface CategoryServiceInterface {
    ResponseEntity<CategoryEntity> addCategory(CategoryEntity category);
    ResponseEntity<List<CategoryEntity>> getAllCategories();
    ResponseEntity<CategoryEntity> updateCategory(int id, CategoryEntity updatedCategory);
    ResponseEntity<String> deleteCategory(int id);
    ResponseEntity<List<CategoryWithProductsDTO>> getAllCategoriesWithProducts();
	ResponseEntity<CategoryEntity> getCategoryByName(String categoryName);
	ResponseEntity<List<CategoryEntity>> getallcategory();
}
