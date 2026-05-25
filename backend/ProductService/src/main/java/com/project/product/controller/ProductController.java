package com.project.product.controller;

import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.project.product.model.CategoryEntityDTO;
import com.project.product.model.ProductDTO;
import com.project.product.model.ProductEntity;
import com.project.product.service.ProductService;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@Tag(name = "Product Controller", description = "Manage product-related operations")

public class ProductController {

    private final ProductService productService;
    //used for internationalization 
    @Autowired
    private MessageSource messageSource;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @Operation(summary = "Fetch all categories")
    @GetMapping("/getallcategory")
    public List<CategoryEntityDTO> getall() {
        return productService.fetchAllCategories();
    }

    @GetMapping("/allproductstranslated")
    public List<ProductDTO> getAllProducts(@RequestParam(name = "locale", defaultValue = "en") String locale) {
        System.out.println(" Requested Locale: " + locale);
        return productService.getAllTranslatedProducts(locale);
    }

    @Operation(summary = "Add a new product")
    @PostMapping("/admin/addproduct")
  //  @CircuitBreaker(name = "productServiceCB", fallbackMethod = "fallbackAllProducts")
    public ResponseEntity<ProductEntity> addproduct(@RequestBody ProductEntity productEntity) {
        return productService.addProduct(productEntity);
    }

    @Operation(summary = "Fetch all products")
    @GetMapping("/allproduct")
    @CircuitBreaker(name = "productServiceCB", fallbackMethod = "fallbackAllProducts")
    public ResponseEntity<List<ProductEntity>> allproduct() {
        return new ResponseEntity<>(productService.allProducts(), HttpStatus.OK);
    }

    // Fallback method
    public ResponseEntity<ProductEntity> fallbackAllProducts(
            ProductEntity productEntity,
            Throwable t) {

        return ResponseEntity
                .status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(null);
    }

    @Operation(summary = "Fetch products with pagination")
    @GetMapping("/allproducts")
    public ResponseEntity<?> getProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "productId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        return ResponseEntity.ok(productService.getProducts(page, size, sortBy, direction));
    }

    @Operation(summary = "Get product by name")
    @GetMapping("/productbyname/{name}")
    public ProductEntity productbyname(@PathVariable String name) {
        return productService.getProductByName(name);
    }

    @Operation(summary = "Get all products sorted by price")
    @GetMapping("/allproduct/sortbyprice")
    public List<ProductEntity> allproductsort() {
        return productService.findAllBySort();
    }

    @Operation(summary = "Get all products sorted by name")
    @GetMapping("/allproduct/sortbyname")
    public List<ProductEntity> allproductsortbyname() {
        return productService.findAllBySortByName();
    }

    @Operation(summary = "Get products by category")
    @GetMapping("/productbycategory/{category}")
    public List<ProductEntity> productbycategory(@PathVariable String category) {
        return productService.getProductsByCategory(category);
    }

    @GetMapping("/productbycategory")
    public List<ProductEntity> productbycategoryParam(@RequestParam String category) {
        return productService.getProductsByCategory(category);
    }

    @Operation(summary = "Update a product by ID")
    @PutMapping("/admin/update/{id}")
    public ResponseEntity<ProductEntity> updateuser(@PathVariable("id") int id, @RequestBody ProductEntity productEntity) {
        return productService.updateEntity(id, productEntity);
    }

    @Operation(summary = "Delete a product by ID")
    @DeleteMapping("/admin/delete/{id}")
    public ResponseEntity<String> deleteuser(@PathVariable("id") int id) {
        return productService.deleteProduct(id);
    }
    @Operation(summary = "Fetch all products with localized names and descriptions")
    @GetMapping("/localized-products")
    public ResponseEntity<List<ProductEntity>> getLocalizedProducts(@RequestParam(defaultValue = "en") String lang) {
        Locale locale = new Locale(lang);
        List<ProductEntity> products = productService.allProducts();

        List<ProductEntity> 
localizedProducts = products.stream().map(product -> {
            String nameKey = "product.name." + product.getProductId();
            String descKey = "product.description." + product.getProductId();
            product.setProductName(messageSource.getMessage(nameKey, null, product.getProductName(), locale));
            product.setProductDescription(messageSource.getMessage(descKey, null, product.getProductDescription(), locale));
            return product;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(localizedProducts);
    }
}
