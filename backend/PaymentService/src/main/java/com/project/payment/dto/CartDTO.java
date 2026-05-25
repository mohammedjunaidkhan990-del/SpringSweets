package com.project.payment.dto;



import java.util.List;

public class CartDTO {
	private int CartId;
    private double totalAmount;
    private List<CartItemDTO> items;

    public CartDTO() {}

   
    public CartDTO(int cartId, double totalAmount, List<CartItemDTO> items) {
		super();
		CartId = cartId;
		this.totalAmount = totalAmount;
		this.items = items;
	}


	public int getCartId() {
		return CartId;
	}


	public void setCartId(int cartId) {
		CartId = cartId;
	}


	// Getters and Setters
    public double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(double totalAmount) { this.totalAmount = totalAmount; }

    public List<CartItemDTO> getItems() { return items; }
    public void setItems(List<CartItemDTO> items) { this.items = items; }
}