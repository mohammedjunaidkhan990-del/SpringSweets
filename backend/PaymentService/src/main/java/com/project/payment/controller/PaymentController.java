package com.project.payment.controller;

import com.project.payment.entity.Payment;
import com.project.payment.service.PaymentService;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@Tag(name = "Payment Controller", description = "Manage payment operations")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @Operation(summary = "Initiate payment for a user")
    @PostMapping("/user/{username}")
    @CircuitBreaker(name = "cartServiceCB", fallbackMethod = "fallbackPayment")
    public ResponseEntity<Map<String, Object>> pay(@PathVariable String username) {
        return paymentService.processPayment(username);
    }
    public ResponseEntity<String> fallbackPayment(Throwable t) {
        String message = "Customer and Cart Service is unavailable, service is under maintenance. Please try again later.";
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(message);
    }

    @Operation(summary = "Get latest payment details of a user")
    @GetMapping("/user/get/{username}")
    public ResponseEntity<Map<String, Object>> getPaymentDetails(@PathVariable String username) {
        return paymentService.getLatestPayment(username);
    }

    @Operation(summary = "Update status of a payment by ID")
    @PutMapping("/update-status/{paymentId}")
    public ResponseEntity<Payment> updateStatus(@PathVariable String paymentId) {
        return paymentService.updatePaymentStatus(paymentId);
    }

    @Operation(summary = "Get all payment records (admin only)")
    @GetMapping("/admin/getallpayement")
    public ResponseEntity<List<Payment>> getAllPayments() {
        return paymentService.getAllPayments();
    }

    @Operation(summary = "Get all payments of a specific user")
    @GetMapping("/user/allpayments/{username}")
    public ResponseEntity<List<Payment>> getAllPaymentsByUser(@PathVariable String username) {
        return paymentService.getAllPaymentsByUser(username);
    }
}
