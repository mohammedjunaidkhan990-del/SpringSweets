package com.project.cart.controller;

import com.project.cart.model.Cart;
import com.project.cart.model.CartItem;
import com.project.cart.service.CartService;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Cart Controller", description = "Operations related to user's cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @Operation(summary = "Add item to cart", description = "Adds a product to the user's cart")
    @ApiResponse(responseCode = "200", description = "Item added to cart")
    @PostMapping("/user/add/{username}/{productName}")
    @CircuitBreaker(name = "cartServiceCB", fallbackMethod = "fallbackAddToCart")
    public ResponseEntity<CartItem> addToCart(
            @PathVariable String username,
            @PathVariable String productName,
            @RequestParam(defaultValue = "1") int quantity
    ) {
        return cartService.addToCart(username, productName, quantity);
    }
    public ResponseEntity<String> fallbackAddToCart(String username, String productName, int quantity, Throwable t) {
        String message = "Product Service is unavailable, service is under maintenance. Please try again later.";
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                             .body(message); // assuming CartItem can hold a message
    }


    @Operation(summary = "Get cart items", description = "Returns all cart items for a user")
    @ApiResponse(responseCode = "200", description = "Cart items returned")
    @GetMapping("/user/{username}")
    public ResponseEntity<Cart> getCart(@PathVariable String username) {
        return cartService.getCartByUsername(username);
    }

    @Operation(summary = "Update quantity", description = "Updates quantity of a product in user's cart")
    @ApiResponse(responseCode = "200", description = "Quantity updated")
    @PutMapping("/user/update/{username}/{productName}")
    public ResponseEntity<CartItem> updateQuantity(
            @PathVariable String username,
            @PathVariable String productName,
            @RequestParam int quantity
    ) {
        return cartService.updateQuantity(username, productName, quantity);
    }

    @Operation(summary = "Remove from cart", description = "Removes a product from user's cart")
    @ApiResponse(responseCode = "200", description = "Item removed")
    @DeleteMapping("/user/remove/{username}/{productName}")
    public ResponseEntity<String> removeFromCart(
            @PathVariable String username,
            @PathVariable String productName
    ) {
        return cartService.removeFromCart(username, productName);
    }

    @Operation(summary = "Clear cart", description = "Removes all items from the user's cart")
    @ApiResponse(responseCode = "200", description = "Cart cleared")
    @DeleteMapping("/user/clear/{username}")
    public ResponseEntity<String> clearCart(@PathVariable String username) {
        return cartService.clearCart(username);
    }
}
