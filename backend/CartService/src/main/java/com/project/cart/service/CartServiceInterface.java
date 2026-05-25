package com.project.cart.service;

import com.project.cart.model.Cart;
import com.project.cart.model.CartItem;
import org.springframework.http.ResponseEntity;
import java.util.List;

public interface CartServiceInterface {
    ResponseEntity<CartItem> addToCart(String username, String productName, int quantity);
    ResponseEntity<Cart> getCartByUsername(String username);
    ResponseEntity<CartItem> updateQuantity(String username, String productName, int quantity);
    ResponseEntity<String> removeFromCart(String username, String productName);
    ResponseEntity<String> clearCart(String username);
}
