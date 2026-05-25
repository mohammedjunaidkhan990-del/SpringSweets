package com.project.product.model;


public class ProductDTO {
    private int productId;
    private String productName;
    private Double productPrice;
    private String productDescription;
    private Boolean productAvailable;
    private String productCategory;
    private String productImageUrl;
	public ProductDTO(int i, String productName, Double productPrice, String productDescription,
			Boolean productAvailable, String productCategory, String productImageUrl) {
		super();
		this.productId = i;
		this.productName = productName;
		this.productPrice = productPrice;
		this.productDescription = productDescription;
		this.productAvailable = productAvailable;
		this.productCategory = productCategory;
		this.productImageUrl = productImageUrl;
	}
	public int getProductId() {
		return productId;
	}
	public void setProductId(int productId) {
		this.productId = productId;
	}
	public String getProductName() {
		return productName;
	}
	public void setProductName(String productName) {
		this.productName = productName;
	}
	public Double getProductPrice() {
		return productPrice;
	}
	public void setProductPrice(Double productPrice) {
		this.productPrice = productPrice;
	}
	public String getProductDescription() {
		return productDescription;
	}
	public void setProductDescription(String productDescription) {
		this.productDescription = productDescription;
	}
	public Boolean getProductAvailable() {
		return productAvailable;
	}
	public void setProductAvailable(Boolean productAvailable) {
		this.productAvailable = productAvailable;
	}
	public String getProductCategory() {
		return productCategory;
	}
	public void setProductCategory(String productCategory) {
		this.productCategory = productCategory;
	}
	public String getProductImageUrl() {
		return productImageUrl;
	}
	public void setProductImageUrl(String productImageUrl) {
		this.productImageUrl = productImageUrl;
	}

    // Constructor, Getters, Setters
    
}