package com.project.product.service;

import com.project.product.exception.ResourceNotFoundException;
import com.project.product.feign.CategoryClient;
import com.project.product.model.CategoryEntityDTO;
import com.project.product.model.ProductDTO;
import com.project.product.model.ProductEntity;
import com.project.product.repository.ProductRepository;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;
@Service
public class ProductService implements ProductServiceInterface {

    private final CategoryClient categoryClient;
    private final ProductRepository productRepository;
    private final GeminiTranslationService translationService;
    public ProductService(CategoryClient categoryClient, ProductRepository productRepository,GeminiTranslationService translationService) {
        this.categoryClient = categoryClient;
        this.productRepository = productRepository;
        this.translationService=translationService;
    }
   
    public List<ProductDTO> getAllTranslatedProducts(String locale) {
        List<ProductEntity> products = productRepository.findAll();

        return products.stream().map(product -> {
            String originalName = product.getProductName();
            String originalDesc = product.getProductDescription();

            String translatedName = translationService.translateText(originalName, locale);
            String translatedDesc = translationService.translateText(originalDesc, locale);

            System.out.println("Translating Product ID " + product.getProductId());
            System.out.println(" Name: " + originalName + " → " + translatedName);
            System.out.println("Desc: " + originalDesc + " → " + translatedDesc);

            return new ProductDTO(
                product.getProductId(),
                translatedName,
                product.getProductPrice(),
                translatedDesc,
                product.isProductAvailable(),
                product.getProductCategory(),
                product.getProductImageUrl()
            );
        }).collect(Collectors.toList());
    }

    @Override
    @Cacheable("categories")
    public List<CategoryEntityDTO> fetchAllCategories() {
        List<CategoryEntityDTO> categories = categoryClient.getAllCategories();
        if (categories.isEmpty()) {
            throw new ResourceNotFoundException("No categories found.");
        }
        return categories;
    }

    @Override
    @CacheEvict(value = {
        "allProducts", "productByName", "productsSortedByPrice",
        "productsSortedByName", "productsByCategory"
    }, allEntries = true)
//    @Caching(put = {@CachePut(value="allproducts",key="#id")})
    public ResponseEntity<ProductEntity> addProduct(ProductEntity productEntity) {
        if (productEntity.getProductName() == null || productEntity.getProductCategory() == null) {
            return ResponseEntity.badRequest().body(null);
        }
        if (productEntity.getProductImageUrl() == null || productEntity.getProductImageUrl().isEmpty()) {
            productEntity.setProductImageUrl("https://example.com/images/default.jpg");
        }

        try {
            CategoryEntityDTO category = categoryClient.getCategoryByName(productEntity.getProductCategory());
            if (category == null) {
                throw new ResourceNotFoundException("Category not found: " + productEntity.getProductCategory());
            }
        } catch (Exception e) {
            throw new ResourceNotFoundException("Category not found: " + productEntity.getProductCategory());
        }

        ProductEntity addedProduct = productRepository.save(productEntity);
        return ResponseEntity.ok(addedProduct);
    }

    @Override
    @Cacheable("allProducts")
    public List<ProductEntity> allProducts() {
        List<ProductEntity> products = productRepository.findAll();
        if (products.isEmpty()) {
            throw new ResourceNotFoundException("No products available.");
        }
        return products;
    }

    public Page<ProductEntity> getProducts(int page, int size, String sortBy, String direction) {
        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return productRepository.findAll(pageable);
    }

    @Override
    @Cacheable(value = "productByName", key = "#name")
    public ProductEntity getProductByName(String name) {
        return productRepository.findByProductName(name)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with name: " + name));
    }

    @Override
    @Cacheable("productsSortedByPrice")
    public List<ProductEntity> findAllBySort() {
        List<ProductEntity> sortedProducts = productRepository.findAll(Sort.by("productPrice"));
        if (sortedProducts.isEmpty()) {
            throw new ResourceNotFoundException("No products available to sort.");
        }
        return sortedProducts;
    }

    @Override
    @Cacheable("productsSortedByName")
    public List<ProductEntity> findAllBySortByName() {
        List<ProductEntity> sortedProducts = productRepository.findAll(Sort.by("productName"));
        if (sortedProducts.isEmpty()) {
            throw new ResourceNotFoundException("No products available to sort.");
        }
        return sortedProducts;
    }

    @Override
    @Cacheable(value = "productsByCategory", key = "#category")
    public List<ProductEntity> getProductsByCategory(String category) {
        List<ProductEntity> products = productRepository.findByProductCategory(category);
        if (products.isEmpty()) {
            throw new ResourceNotFoundException("No products found in category: " + category);
        }
        return products;
    }

    @Override
    @CacheEvict(value = {
        "allProducts", "productByName", "productsSortedByPrice",
        "productsSortedByName", "productsByCategory"
    }, allEntries = true)
    public ResponseEntity<ProductEntity> updateEntity(int productId, ProductEntity newProduct) {
        return productRepository.findById(productId)
                .map(existing -> {
                    existing.setProductName(newProduct.getProductName());
                    existing.setProductPrice(newProduct.getProductPrice());
                    existing.setProductDescription(newProduct.getProductDescription());
                    existing.setProductAvailable(newProduct.isProductAvailable());
                    existing.setProductCategory(newProduct.getProductCategory());
                    ProductEntity updated = productRepository.save(existing);
                    return ResponseEntity.ok(updated);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @Override
    @CacheEvict(value = {
        "allProducts", "productByName", "productsSortedByPrice",
        "productsSortedByName", "productsByCategory"
    }, allEntries = true)
    public ResponseEntity<String> deleteProduct(int productId) {
        if (!productRepository.existsById(productId)) {
            return ResponseEntity.status(404).body("Product not found.");
        }
        productRepository.deleteById(productId);
        return ResponseEntity.ok("Product with ID %d deleted successfully.".formatted(productId));
    }
}
