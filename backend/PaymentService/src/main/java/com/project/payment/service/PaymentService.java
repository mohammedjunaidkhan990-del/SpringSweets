package com.project.payment.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.project.payment.dto.CartDTO;
import com.project.payment.dto.CustomerDTO;
import com.project.payment.entity.Payment;
import com.project.payment.exception.InvalidInputException;
import com.project.payment.exception.ResourceNotFoundException;
import com.project.payment.feign.CartClient;
import com.project.payment.feign.CustomerClient;
import com.project.payment.repository.PaymentRepository;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class PaymentService implements PaymentServiceInterface {

    @Value("${stripe.secret.key}")
    private String stripeSecretKey;

    private final CartClient cartClient;
    private final PaymentRepository paymentRepository;
    private final CustomerClient customerClient;
    private final EmailService emailService;
    PaymentService(CartClient cartClient, PaymentRepository paymentRepository,
                          CustomerClient customerClient, EmailService emailService) {
        this.cartClient = cartClient;
        this.paymentRepository = paymentRepository;
        this.customerClient = customerClient;
        this.emailService = emailService;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }

    @Override
    @CacheEvict(value = {"latestPayment", "allPayments", "paymentsByUser"}, allEntries = true)
    public ResponseEntity<Map<String, Object>> processPayment(String username) {
        try {
            if (username == null || username.trim().isEmpty()) {
                throw new InvalidInputException("Username is required");
            }

            CartDTO cart = cartClient.getCartByUsername(username);
            if (cart == null || cart.getItems().isEmpty()) {
                throw new ResourceNotFoundException("No cart found for username: " + username);
            }

            double totalAmount = cart.getTotalAmount();

            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount((long) (totalAmount * 100))
                    .setCurrency("inr")
                    .setDescription("Payment for Cart ID: " + cart.getCartId())
                    .setAutomaticPaymentMethods(
                            PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                                    .setEnabled(true)
                                    .build()
                    ).build();

            PaymentIntent paymentIntent = PaymentIntent.create(params);

            ObjectMapper mapper = new ObjectMapper();
            String itemsJson = mapper.writeValueAsString(cart.getItems());

            Payment payment = new Payment(username, totalAmount, paymentIntent.getStatus(), itemsJson);
            payment.setPaymentId(paymentIntent.getId());
            paymentRepository.save(payment);

            cartClient.clearCart(username);

            Map<String, Object> response = new HashMap<>();
            response.put("paymentId", paymentIntent.getId());
            response.put("username", username);
            response.put("cartId", cart.getCartId());
            response.put("amount", totalAmount);
            response.put("status", paymentIntent.getStatus());
            response.put("clientSecret", paymentIntent.getClientSecret());

            return ResponseEntity.ok(response);
        } catch (StripeException e) {
            throw new RuntimeException("Stripe error: " + e.getMessage());
        } catch (Exception e) {
            throw new RuntimeException("Error processing payment: " + e.getMessage());
        }
    }

    @Override
    @CacheEvict(value = {"latestPayment", "allPayments", "paymentsByUser"}, allEntries = true)
    public ResponseEntity<Payment> updatePaymentStatus(String paymentId) {
        try {
            if (paymentId == null || paymentId.trim().isEmpty()) {
                throw new InvalidInputException("Payment ID is required");
            }

            PaymentIntent intent = PaymentIntent.retrieve(paymentId);
            Payment payment = paymentRepository.findById(paymentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + paymentId));

            payment.setStatus(intent.getStatus());
            Payment updated = paymentRepository.save(payment);

            if ("succeeded".equalsIgnoreCase(intent.getStatus())) {
                String username = payment.getUsername();
                CartDTO cart = cartClient.getCartByUsername(username);
                CustomerDTO customer = customerClient.getCustomer(username);

                LocalDate shippingDate = LocalDate.now().plusDays(1);
                LocalDate deliveryDate = shippingDate.plusDays(3);

                emailService.sendPaymentEmail(customer, updated, shippingDate, deliveryDate, cart.getItems());
            }

            return ResponseEntity.ok(updated);
        } catch (StripeException e) {
            throw new RuntimeException("Stripe error: " + e.getMessage());
        }
    }

    @Override
    @Cacheable(value = "latestPayment", key = "#username")
    public ResponseEntity<Map<String, Object>> getLatestPayment(String username) {
        if (username == null || username.trim().isEmpty()) {
            throw new InvalidInputException("Username is required");
        }

        Payment payment = paymentRepository.findTopByUsernameOrderByPaymentIdDesc(username)
                .orElseThrow(() -> new ResourceNotFoundException("No payments found for username: " + username));

        Map<String, Object> response = Map.of(
                "paymentId", payment.getPaymentId(),
                "username", payment.getUsername(),
                "amount", payment.getAmount(),
                "status", payment.getStatus()
        );

        return ResponseEntity.ok(response);
    }

    @Override
    @Cacheable("allPayments")
    public ResponseEntity<List<Payment>> getAllPayments() {
        List<Payment> payments = paymentRepository.findByStatus("succeeded");
        if (payments.isEmpty()) {
            throw new ResourceNotFoundException("No successful payments available");
        }
        return ResponseEntity.ok(payments);
    }

    @Override
    @Cacheable(value = "paymentsByUser", key = "#username")
    public ResponseEntity<List<Payment>> getAllPaymentsByUser(String username) {
        if (username == null || username.trim().isEmpty()) {
            throw new InvalidInputException("Username is required");
        }

        List<Payment> payments = paymentRepository
                .findByUsernameAndStatusOrderByPaymentIdDesc(username, "succeeded");

        if (payments == null || payments.isEmpty()) {
            throw new ResourceNotFoundException("No succeeded payments found for username: " + username);
        }

        return ResponseEntity.ok(payments);
    }
}