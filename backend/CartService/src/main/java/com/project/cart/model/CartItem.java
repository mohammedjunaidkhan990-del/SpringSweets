package com.project.cart.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
public class CartItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @NotBlank(message = "Username is required")
    private String username;

    @NotNull(message = "Product ID is required")
    @Min(value = 1, message = "Product ID must be positive")
    private Integer productId;

    @NotBlank(message = "Product name is required")
    private String productName;

    @Positive(message = "Product price must be positive")
    private double productPrice;

    @Min(value = 1, message = "Quantity must be at least 1")
    private int quantity;

    public CartItem() {}

    public CartItem(int id, String username, int productId, String productName, double productPrice, int quantity) {
        this.id = id;
        this.username = username;
        this.productId = productId;
        this.productName = productName;
        this.productPrice = productPrice;
        this.quantity = quantity;
    }

    // Getters and setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public int getProductId() { return productId; }
    public void setProductId(int productId) { this.productId = productId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public double getProductPrice() { return productPrice; }
    public void setProductPrice(double productPrice) { this.productPrice = productPrice; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
}
