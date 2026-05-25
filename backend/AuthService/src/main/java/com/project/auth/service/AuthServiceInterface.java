package com.project.auth.service;

import com.project.auth.model.User;

import java.util.List;

public interface AuthServiceInterface {
    String sendOtp(User user);
    String verifyOtp(String username, String otp);
    String login(String username, String password);
    List<User> getAllUsers();
    List<User> getUsersByRole(String role);
}
