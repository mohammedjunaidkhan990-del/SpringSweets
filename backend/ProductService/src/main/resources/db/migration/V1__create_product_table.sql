CREATE TABLE productservice (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(100) NOT NULL,
    product_price DOUBLE NOT NULL CHECK (product_price > 0),
    product_description VARCHAR(255) NOT NULL,
    product_available BOOLEAN NOT NULL,
    product_category VARCHAR(255) NOT NULL,
    product_image_url VARCHAR(255) NOT NULL
);