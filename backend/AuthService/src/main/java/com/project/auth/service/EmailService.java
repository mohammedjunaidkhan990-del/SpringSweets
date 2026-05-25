package com.project.auth.service;

import jakarta.mail.*;
import jakarta.mail.internet.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Properties;

@Service
public class EmailService {

    @Value("${email.username}")
    private String username;

    @Value("${email.password}")
    private String password;

    public void sendEmail(String recipient, String subject, String userName, String userRole) {
        sendMail(recipient, subject,
            "Dear " + userName + ",\n\n"
            + "Welcome to our platform. Your account is created.\n"
            + "Username: " + userName + "\n"
            + "Email: " + recipient + "\n"
            + "Role: " + userRole + "\n\n"
            + "Please keep your credentials secure.\n\n"
            + "Regards,\nOnline Sweet Mart Team");
    }

    public void sendOtpEmail(String recipient, String otp) {
        sendMail(recipient, "OTP for Registration",
            "Your OTP for registration is: " + otp + "\n\nThis OTP is valid for 5 minutes.");
    }

    private void sendMail(String recipient, String subject, String body) {
        Properties props = new Properties();
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.host", "smtp.gmail.com");
        props.put("mail.smtp.port", "587");

        Session session = Session.getInstance(props, new Authenticator() {
            @Override
            protected PasswordAuthentication getPasswordAuthentication() {
                return new PasswordAuthentication(username, password);
            }
        });

        try {
            Message message = new MimeMessage(session);
            message.setFrom(new InternetAddress(username));
            message.setRecipients(Message.RecipientType.TO, InternetAddress.parse(recipient));
            message.setSubject(subject);
            message.setText(body);
            Transport.send(message);
        } catch (MessagingException e) {
            e.printStackTrace();
        }
    }
}
