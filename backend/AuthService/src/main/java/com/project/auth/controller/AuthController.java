package com.project.auth.controller;

import com.project.auth.model.User;
import com.project.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Authentication Controller", description = "Handles registration, login, and OTP verification")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Send OTP
    @Operation(summary = "Send OTP to Email")
    @PostMapping("/register/request-otp")
    public ResponseEntity<String> requestOtp(@RequestBody User user) {
        String result = authService.sendOtp(user);
        return result.equals("OTP sent to email")
                ? ResponseEntity.ok(result)
                : ResponseEntity.badRequest().body(result);
    }

    // Verify OTP
    @Operation(summary = "Verify OTP")
    @PostMapping("/register/verify-otp")
    public ResponseEntity<String> verifyOtp(@RequestParam String username, @RequestParam String otp) {
        String result = authService.verifyOtp(username, otp);
        return result.equals("OTP verified successfully")
                ? ResponseEntity.ok(result)
                : ResponseEntity.badRequest().body(result);
    }

    // Login
    @Operation(summary = "Login User")
    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody LoginRequest request) {
        try {
            String token = authService.login(request.getUsername(), request.getPassword());
            return ResponseEntity.ok(token);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    // Get all users
    @Operation(summary = "Get All Users")
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }

    // Get users by role
    @Operation(summary = "Get Users by Role")
    @GetMapping("/users/role/{role}")
    public ResponseEntity<List<User>> getUsersByRole(@PathVariable String role) {
        return ResponseEntity.ok(authService.getUsersByRole(role.toUpperCase()));
    }
 // Check if a user exists by username
    @GetMapping("/users/exists/{username}")
    public ResponseEntity<Boolean> userExists(@PathVariable String username) {
        boolean exists = authService.userExists(username);
        return ResponseEntity.ok(exists);
    }
    @Operation(summary = "Register Admin (No OTP)")
    @PostMapping("/register/admin")
    public ResponseEntity<String> registerAdmin(@RequestBody User user) {
        // Force role as ADMIN
        user.setRole("ADMIN");
        // Directly activate
        user.setOtpVerified(true);
        String result = authService.registerAdmin(user);
        return ResponseEntity.ok(result);
    }

    // DTO for login
    static class LoginRequest {
        private String username;
        private String password;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}
