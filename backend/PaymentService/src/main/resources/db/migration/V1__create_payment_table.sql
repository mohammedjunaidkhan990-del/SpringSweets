CREATE TABLE payments (
    payment_id VARCHAR(255) PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    amount DOUBLE NOT NULL CHECK (amount > 0),
    status VARCHAR(255) NOT NULL,
    cart_items_json TEXT
);