//package com.project.payment.service;
//
//import com.project.payment.dto.BillDTO;
//import com.project.payment.entity.Payment;
//import com.project.payment.feign.OrderBillClient;
//import com.project.payment.repository.PaymentRepository;
//import com.stripe.exception.StripeException;
//import com.stripe.model.PaymentIntent;
//import com.stripe.param.PaymentIntentCreateParams;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.Test;
//import org.mockito.*;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//
//import java.util.*;
//
//import static org.junit.jupiter.api.Assertions.*;
//import static org.mockito.Mockito.*;
//
//class PaymentServiceTest {
//
//    @Mock
//    private OrderBillClient orderBillClient;
//
//    @Mock
//    private PaymentRepository paymentRepository;
//
//    @InjectMocks
//    private PaymentService paymentService;
//
//    private BillDTO bill;
//    private Payment payment;
//
//    @BeforeEach
//    void setUp() {
//        MockitoAnnotations.openMocks(this);
//        bill = new BillDTO();
//        bill.setBillId(6L);
//        bill.setSweetOrderId(5L);
//        bill.setTotalAmount(100.0);
//
//        payment = new Payment("pi_123", "junaid", 6L, 100.0, "succeeded");
//    }
//
//    @Test
//    void processPayment_valid() throws Exception {
//        when(orderBillClient.getBillByUsername("junaid")).thenReturn(bill);
//
//        try (MockedStatic<PaymentIntent> mockedStatic = mockStatic(PaymentIntent.class)) {
//            PaymentIntent mockIntent = mock(PaymentIntent.class);
//            when(mockIntent.getId()).thenReturn("pi_123");
//            when(mockIntent.getStatus()).thenReturn("succeeded");
//            when(mockIntent.getClientSecret()).thenReturn("secret_abc");
//
//            mockedStatic.when(() -> PaymentIntent.create(any(PaymentIntentCreateParams.class)))
//                        .thenReturn(mockIntent);
//
//            ResponseEntity<Map<String, Object>> response = paymentService.processPayment("junaid");
//            assertEquals(HttpStatus.OK, response.getStatusCode());
//            assertEquals("pi_123", response.getBody().get("paymentId"));
//        }
//    }
//
//    @Test
//    void processPayment_nullUsername() {
//        ResponseEntity<Map<String, Object>> response = paymentService.processPayment(null);
//        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
//    }
//
//    @Test
//    void processPayment_billNotFound() {
//        when(orderBillClient.getBillByUsername("junaid")).thenReturn(null);
//        ResponseEntity<Map<String, Object>> response = paymentService.processPayment("junaid");
//        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
//    }
//
////    @Test
////    void processPayment_stripeException() throws Exception {
////        when(orderBillClient.getBillByUsername("junaid")).thenReturn(bill);
////        try (MockedStatic<PaymentIntent> mockedStatic = mockStatic(PaymentIntent.class)) {
////            mockedStatic.when(() -> PaymentIntent.create(any(PaymentIntentCreateParams.class)))
////                        .thenThrow(new StripeException("Stripe error", null, null, 500, null));
////
////            ResponseEntity<Map<String, Object>> response = paymentService.processPayment("junaid");
////            assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
////        }
////    }
//
//    @Test
//    void getLatestPayment_valid() {
//        when(paymentRepository.findTopByUsernameOrderByPaymentIdDesc("junaid"))
//                .thenReturn(Optional.of(payment));
//
//        ResponseEntity<Map<String, Object>> response = paymentService.getLatestPayment("junaid");
//        assertEquals(HttpStatus.OK, response.getStatusCode());
//        assertEquals("junaid", response.getBody().get("username"));
//    }
//
//    @Test
//    void getLatestPayment_notFound() {
//        when(paymentRepository.findTopByUsernameOrderByPaymentIdDesc("junaid"))
//                .thenReturn(Optional.empty());
//
//        ResponseEntity<Map<String, Object>> response = paymentService.getLatestPayment("junaid");
//        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
//    }
//
//    @Test
//    void updatePaymentStatus_Success() throws StripeException {
//        try (MockedStatic<PaymentIntent> mockedStatic = mockStatic(PaymentIntent.class)) {
//            // Mock Stripe PaymentIntent
//            PaymentIntent mockIntent = mock(PaymentIntent.class);
//            when(mockIntent.getStatus()).thenReturn("updated_status");
//
//            // Mock static method
//            mockedStatic.when(() -> PaymentIntent.retrieve("pi_123")).thenReturn(mockIntent);
//
//            // Mock repo findById
//            Payment paymentInDb = new Payment("pi_123", "junaid", 6L, 100.0, "succeeded");
//            when(paymentRepository.findById("pi_123")).thenReturn(Optional.of(paymentInDb));
//
//            // Mock repo save
//            Payment updatedPayment = new Payment("pi_123", "junaid", 6L, 100.0, "updated_status");
//            when(paymentRepository.save(any(Payment.class))).thenReturn(updatedPayment);
//
//            // Call service
//            ResponseEntity<Payment> response = paymentService.updatePaymentStatus("pi_123");
//
//            // Assertions
//            assertEquals(HttpStatus.OK, response.getStatusCode());
//            assertNotNull(response.getBody());
//            assertEquals("updated_status", response.getBody().getStatus());
//        }
//    }
//
//
//    @Test
//    void updatePaymentStatus_notFound() throws Exception {
//        when(paymentRepository.findById("pi_123")).thenReturn(Optional.empty());
//        try (MockedStatic<PaymentIntent> mockedStatic = mockStatic(PaymentIntent.class)) {
//            PaymentIntent intent = mock(PaymentIntent.class);
//            when(intent.getStatus()).thenReturn("updated_status");
//            mockedStatic.when(() -> PaymentIntent.retrieve("pi_123")).thenReturn(intent);
//
//            ResponseEntity<Payment> response = paymentService.updatePaymentStatus("pi_123");
//            assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
//        }
//    }
//
//    @Test
//    void getAllPayments_valid() {
//        when(paymentRepository.findAll()).thenReturn(List.of(payment));
//        ResponseEntity<List<Payment>> response = paymentService.getAllPayments();
//        assertEquals(HttpStatus.OK, response.getStatusCode());
//        assertFalse(response.getBody().isEmpty());
//    }
//
//    @Test
//    void getAllPayments_empty() {
//        when(paymentRepository.findAll()).thenReturn(List.of());
//        ResponseEntity<List<Payment>> response = paymentService.getAllPayments();
//        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
//    }
//
//    @Test
//    void getAllPaymentsByUser_valid() {
//        when(paymentRepository.findByUsernameOrderByPaymentIdDesc("junaid"))
//                .thenReturn(List.of(payment));
//        ResponseEntity<List<Payment>> response = paymentService.getAllPaymentsByUser("junaid");
//        assertEquals(HttpStatus.OK, response.getStatusCode());
//    }
//
//    @Test
//    void getAllPaymentsByUser_empty() {
//        when(paymentRepository.findByUsernameOrderByPaymentIdDesc("junaid"))
//                .thenReturn(Collections.emptyList());
//        ResponseEntity<List<Payment>> response = paymentService.getAllPaymentsByUser("junaid");
//        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
//    }
//
//    @Test
//    void getAllPaymentsByUser_badRequest() {
//        ResponseEntity<List<Payment>> response = paymentService.getAllPaymentsByUser(null);
//        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
//    }
//}
