package com.project.payment.service;

import com.project.payment.dto.CustomerDTO;
import com.project.payment.entity.Payment;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

import com.project.payment.dto.*;
@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPaymentEmail(CustomerDTO customer, Payment payment,
            LocalDate shippingDate, LocalDate deliveryDate,
            List<CartItemDTO> items) {
try {
MimeMessage message = mailSender.createMimeMessage();
MimeMessageHelper helper = new MimeMessageHelper(message, true);

helper.setTo(customer.getEmail());
helper.setSubject("Payment Confirmation - Sweet Mart");

StringBuilder body = new StringBuilder();

body.append("<h3>Dear ").append(customer.getName()).append(",</h3>")
.append("<p>Thank you for your payment! Here are your details:</p>")
.append("<ul>")
.append("<li><strong>Payment ID:</strong> ").append(payment.getPaymentId()).append("</li>")
.append("<li><strong>Amount Paid:</strong> ₹").append(payment.getAmount()).append("</li>")
.append("<li><strong>Status:</strong> ").append(payment.getStatus()).append("</li>")
.append("<li><strong>Shipping Address:</strong> ").append(customer.getShippingAddress()).append("</li>")
.append("<li><strong>Shipping Date:</strong> ").append(shippingDate).append("</li>")
.append("<li><strong>Expected Delivery:</strong> ").append(deliveryDate).append("</li>")
.append("<li><strong>Order Items:</strong> ").append(payment.getCartItemsJson()).append("</li>")
.append("</ul>")
.append("<h4>Order Items:</h4>")
.append("<p>We appreciate your order!<br/>Sweet Mart Team</p>");

helper.setText(body.toString(), true);

mailSender.send(message);

System.out.println("✅ Email sent to " + customer.getEmail());

} catch (MessagingException e) {
System.err.println("❌ Failed to send payment email: " + e.getMessage());
e.printStackTrace();
}

    }
}