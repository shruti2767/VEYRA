
package com.veyra.veyra.controller;

import com.veyra.veyra.dto.LoginRequest;
import com.veyra.veyra.entity.User;
import com.veyra.veyra.service.UserService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Register a new user
    @PostMapping
    public User createUser(@RequestBody User user) {
        return userService.createUser(user);
    }

    // Verify registration OTP
    @PostMapping("/verify-otp")
    public String verifyEmailOtp(@RequestBody Map<String, String> request) {
        return userService.verifyEmailOtp(
                request.get("email"),
                request.get("otp")
        );
    }

    // Resend registration OTP
    @PostMapping("/resend-otp")
    public String resendEmailOtp(@RequestBody Map<String, String> request) {
        return userService.resendEmailOtp(request.get("email"));
    }

    // Forgot password
    @PostMapping("/forgot-password")
    public String forgotPassword(@RequestBody Map<String, String> request) {
        return userService.forgotPassword(request.get("email"));
    }

    // Reset password
    @PostMapping("/reset-password")
    public String resetPassword(@RequestBody Map<String, String> request) {
        return userService.resetPassword(
                request.get("email"),
                request.get("otp"),
                request.get("newPassword")
        );
    }

    // Login and generate JWT
    @PostMapping("/login")
    public String login(@RequestBody LoginRequest loginRequest) {
        return userService.login(loginRequest);
    }

    // Get all users
    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    // Get user by ID
    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    // Delete user
    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
    }

    // Update user
    @PutMapping("/{id}")
    public User updateUser(
            @PathVariable Long id,
            @RequestBody User user) {
        return userService.updateUser(id, user);
    }
    @DeleteMapping("/my-account/delete")    public String deleteMyAccount(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserDetails userDetails) {

        if (userDetails == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.UNAUTHORIZED,
                    "Please log in to continue."
            );
        }

        return userService.deleteMyAccount(
                userDetails.getUsername(),
                request.get("password")
        );
    }
}
