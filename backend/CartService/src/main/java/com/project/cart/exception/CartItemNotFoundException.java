package com.project.cart.exception;

public class CartItemNotFoundException extends RuntimeException {
	 private static final long serialVersionUID = 1L; 
    public CartItemNotFoundException(String productName) {
        super("Cart item with product '" + productName + "' not found in cart");
    }
}
