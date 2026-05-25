package com.project.product.service;

import com.project.product.model.ProductEntity;
import com.project.product.model.CategoryEntityDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface ProductServiceInterface {
    List<CategoryEntityDTO> fetchAllCategories();
    ResponseEntity<ProductEntity> addProduct(ProductEntity productEntity);
    List<ProductEntity> allProducts();
    ProductEntity getProductByName(String name);
    List<ProductEntity> findAllBySort();
    List<ProductEntity> findAllBySortByName();
    List<ProductEntity> getProductsByCategory(String category);
    ResponseEntity<ProductEntity> updateEntity(int productId, ProductEntity newProduct);
    ResponseEntity<String> deleteProduct(int productId);
	
}
