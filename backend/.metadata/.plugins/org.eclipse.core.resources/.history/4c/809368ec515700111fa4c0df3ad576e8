package com.project.auth.service;

import com.project.auth.exception.AuthenticationException;
import com.project.auth.model.User;
import com.project.auth.repo.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class AuthService implements AuthServiceInterface {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);
    private static final Random RANDOM = new Random();

    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final EmailService emailService;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository repo, PasswordEncoder encoder, EmailService emailService, JwtUtil jwtUtil) {
        this.repo = repo;
        this.encoder = encoder;
        this.emailService = emailService;
        this.jwtUtil = jwtUtil;
    }

   
    @Override
    public String sendOtp(User user) {
        // Admin should not be registered via OTP
        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            return "Admin cannot be registered from frontend. Please contact system administrator.";
        }

        if (repo.findByUsername(user.getUsername()).isPresent()) {
            return "Username already exists";
        }
        if (repo.findByUserEmail(user.getUserEmail()).isPresent()) {
            return "Email already registered";
        }

        String otp = String.format("%06d", RANDOM.nextInt(1000000));
        logger.info("Generated OTP for {}: {}", user.getUserEmail(), otp);

        user.setOtp(otp);
        user.setOtpVerified(false);
        user.setPassword(encoder.encode(user.getPassword()));
        repo.save(user);
        emailService.sendOtpEmail(user.getUserEmail(), otp);
        return "OTP sent to email";
    }

    @Override
    public String verifyOtp(String username, String otp) {
        Optional<User> userOpt = repo.findByUsername(username);
        if (userOpt.isEmpty()) return "User not found";

        User user = userOpt.get();
        if (user.isOtpVerified()) return "OTP already verified";

        if (user.getOtp().equals(otp)) {
            user.setOtpVerified(true);
            repo.save(user);

            // Only normal users get welcome email
            if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
                emailService.sendEmail(
                        user.getUserEmail(),
                        "Welcome to Online Sweet Mart!",
                        user.getUsername(),
                        user.getRole()
                );
            }

            return "OTP verified successfully";
        }
        return "Invalid OTP";
    }

    
    @Override
    public String login(String username, String password) {
        User user = repo.findByUsername(username)
                .orElseThrow(() -> new AuthenticationException("User not found"));

        // Check OTP verification for normal users
        if ("USER".equalsIgnoreCase(user.getRole()) && !user.isOtpVerified()) {
            throw new AuthenticationException("OTP not verified. Please verify OTP before login.");
        }

        if (encoder.matches(password, user.getPassword())) {
            return jwtUtil.generateToken(user.getUsername(), user.getRole());
        } else {
            throw new AuthenticationException("Invalid credentials");
        }
    }


    @Override
    public List<User> getAllUsers() {
        return repo.findAll();
    }

    public boolean userExists(String username) {
        return repo.findByUsername(username).isPresent();
    }

    @Override
    public List<User> getUsersByRole(String role) {
        return repo.findByRoleIgnoreCase(role);
    }
    public String registerAdmin(User user) {
        if (repo.findByUsername(user.getUsername()).isPresent()) {
            return "Admin username already exists";
        }
        if (repo.findByUserEmail(user.getUserEmail()).isPresent()) {
            return "Admin email already registered";
        }

        user.setPassword(encoder.encode(user.getPassword()));
        user.setOtpVerified(true); // bypass OTP
        repo.save(user);

        emailService.sendEmail(user.getUserEmail(), "Welcome Admin!", user.getUsername(), user.getRole());
        return "Admin registered successfully";
    }

}
