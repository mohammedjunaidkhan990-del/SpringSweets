package com.project.cart.service;

import com.project.cart.exception.*;
import com.project.cart.feign.AuthClient;
import com.project.cart.feign.ProductFeignClient;
import com.project.cart.model.Cart;
import com.project.cart.model.CartItem;
import com.project.cart.model.ProductEntity;
import com.project.cart.repository.CartItemRepository;
import com.project.cart.repository.CartRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class CartService implements CartServiceInterface {

    private final CartItemRepository cartItemRepository;
    private final CartRepository cartRepository;
    private final ProductFeignClient productClient;
    private final AuthClient authClient;

    public CartService(CartItemRepository cartItemRepository,
                       CartRepository cartRepository,
                       ProductFeignClient productClient,
                       AuthClient authClient) {
        this.cartItemRepository = cartItemRepository;
        this.cartRepository = cartRepository;
        this.productClient = productClient;
        this.authClient = authClient;
    }

    /** Add an item to the cart */
    @Override
    public ResponseEntity<CartItem> addToCart(String username, String productName, int quantity) {
        if (username == null || username.trim().isEmpty()
                || productName == null || productName.trim().isEmpty()
                || quantity <= 0) {
            throw new InvlalidInputException("Invalid input for addToCart");
        }

        // Check if user exists
        Boolean exists = authClient.userExists(username);
        if (exists == null || !exists) {
            throw new UserNotFoundException(username);
        }

        // Get or create cart
        Cart cart = cartRepository.findByUsername(username).orElse(new Cart());
        cart.setUsername(username);

        if (cart.getItems() == null) {
            cart.setItems(new ArrayList<>());
        }

        // Check if product exists in cart
        CartItem existingItem = cart.getItems().stream()
                .filter(item -> item.getProductName().equals(productName))
                .findFirst()
                .orElse(null);

        if (existingItem != null) {
            existingItem.setQuantity(existingItem.getQuantity() + quantity);
        } else {
            ProductEntity product = productClient.getProductByName(productName);
            if (product == null) {
                throw new ProductNotFoundException(productName);
            }
            CartItem newItem = new CartItem();
            newItem.setUsername(username);
            newItem.setProductId(product.getProductId());
            newItem.setProductName(product.getProductName());
            newItem.setProductPrice(product.getProductPrice());
            newItem.setQuantity(quantity);

            cart.getItems().add(newItem);
        }

        // Recalculate total and save
        cart.calculateTotal();
        cartRepository.save(cart);

        // Return the added/updated item
        CartItem responseItem = cart.getItems().stream()
                .filter(item -> item.getProductName().equals(productName))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Item not found after adding to cart"));

        return ResponseEntity.status(HttpStatus.CREATED).body(responseItem);
    }

    /** Get cart items for a user */
    @Override
    public ResponseEntity<Cart> getCartByUsername(String username) {
        if (username == null || username.trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }

        // Fetch cart for the user
        Cart cart = cartRepository.findByUsername(username).orElse(null);

        if (cart == null) {
            // No cart exists yet, return empty cart
            Cart emptyCart = new Cart();
            emptyCart.setUsername(username);
            emptyCart.setItems(new ArrayList<>());
            emptyCart.setTotalAmount(0);
            return ResponseEntity.ok(emptyCart);
        }

        // Recalculate total in case items changed
        cart.calculateTotal();

        return ResponseEntity.ok(cart);
    }

    /** Update quantity */
    @Override
    public ResponseEntity<CartItem> updateQuantity(String username, String productName, int quantity) {
        if (username == null || username.trim().isEmpty()
                || productName == null || productName.trim().isEmpty()
                || quantity <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }

        Cart cart = cartRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(username));

        CartItem existingItem = cart.getItems().stream()
                .filter(item -> item.getProductName().equals(productName))
                .findFirst()
                .orElse(null);

        if (existingItem == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }

        existingItem.setQuantity(quantity);
        cart.calculateTotal();
        cartRepository.save(cart);

        return ResponseEntity.ok(existingItem);
    }

    /** Remove item */
    @Override
    public ResponseEntity<String> removeFromCart(String username, String productName) {
        if (username == null || username.trim().isEmpty()
                || productName == null || productName.trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid input for removeFromCart");
        }

        Cart cart = cartRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(username));

        CartItem existingItem = cart.getItems().stream()
                .filter(item -> item.getProductName().equals(productName))
                .findFirst()
                .orElse(null);

        if (existingItem == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Cart item not found for remove");
        }

        cart.getItems().remove(existingItem);
        cart.calculateTotal();
        cartRepository.save(cart);

        return ResponseEntity.ok("Product removed from cart successfully.");
    }

    /** Clear all cart items */
    @Override
    public ResponseEntity<String> clearCart(String username) {
        if (username == null || username.trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Username is required for clearCart");
        }

        Cart cart = cartRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(username));

        cart.getItems().clear();
        cart.calculateTotal();
        cartRepository.save(cart);

        return ResponseEntity.ok("Cart cleared successfully.");
    }
}
