package com.project.payment.service;

import com.project.payment.entity.Payment;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

public interface PaymentServiceInterface {
    ResponseEntity<Map<String, Object>> processPayment(String username);
    ResponseEntity<Map<String, Object>> getLatestPayment(String username);
    ResponseEntity<Payment> updatePaymentStatus(String paymentId);
    ResponseEntity<List<Payment>> getAllPayments();
    ResponseEntity<List<Payment>> getAllPaymentsByUser(String username);
}
