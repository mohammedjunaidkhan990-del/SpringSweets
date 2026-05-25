package com.project.payment.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import java.util.UUID;

@Entity
@Table(name = "payments")
public class Payment {

    @Id
    private String paymentId;

    @NotBlank(message = "Username is required")
    private String username;

    @Positive(message = "Amount must be positive")
    private double amount;

    @NotBlank(message = "Status is required")
    private String status;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String cartItemsJson; // Stores cart items as JSON

    public Payment() {
        this.paymentId = UUID.randomUUID().toString();
    }

    public Payment(String username, double amount, String status, String cartItemsJson) {
        this.paymentId = UUID.randomUUID().toString();
        this.username = username;
        this.amount = amount;
        this.status = status;
        this.cartItemsJson = cartItemsJson;
    }

    // Getters and Setters
    public String getPaymentId() { return paymentId; }
    public void setPaymentId(String paymentId) { this.paymentId = paymentId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCartItemsJson() { return cartItemsJson; }
    public void setCartItemsJson(String cartItemsJson) { this.cartItemsJson = cartItemsJson; }
}
