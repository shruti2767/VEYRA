
package com.veyra.veyra.service;

import com.veyra.veyra.dto.LoginRequest;
import com.veyra.veyra.entity.User;
import com.veyra.veyra.repository.UserRepository;
import com.veyra.veyra.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailService emailService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    // Register user and send verification OTP
    public User createUser(User user) {

        if (user.getName() == null || user.getName().isBlank()
                || user.getEmail() == null || user.getEmail().isBlank()
                || user.getPassword() == null || user.getPassword().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name, email and password are required."
            );
        }

        String email = user.getEmail().trim().toLowerCase();
        user.setEmail(email);
        user.setName(user.getName().trim());

        if (userRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered. Please sign in or use another email address."
            );
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setEmailVerified(false);

        String otp = generateOtp();

        user.setVerificationOtpHash(passwordEncoder.encode(otp));
        user.setVerificationOtpExpiry(LocalDateTime.now().plusMinutes(5));
        user.setVerificationOtpAttempts(0);
        user.setVerificationOtpLastSent(LocalDateTime.now());

        User savedUser = userRepository.save(user);

        emailService.sendOtpEmail(savedUser.getEmail(), otp);

        return savedUser;
    }

    // Verify email OTP
    public String verifyEmailOtp(String email, String otp) {

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Account not found."
                ));

        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            return "Email is already verified.";
        }

        if (user.getVerificationOtpHash() == null
                || user.getVerificationOtpExpiry() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please request a new OTP."
            );
        }

        if (LocalDateTime.now().isAfter(user.getVerificationOtpExpiry())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "OTP has expired. Please request a new OTP."
            );
        }

        int attempts = user.getVerificationOtpAttempts() == null
                ? 0 : user.getVerificationOtpAttempts();

        if (attempts >= 5) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Maximum OTP attempts reached. Request a new OTP."
            );
        }

        if (otp == null || !passwordEncoder.matches(
                otp, user.getVerificationOtpHash())) {

            user.setVerificationOtpAttempts(attempts + 1);
            userRepository.save(user);

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid OTP. Please try again."
            );
        }

        user.setEmailVerified(true);
        user.setVerificationOtpHash(null);
        user.setVerificationOtpExpiry(null);
        user.setVerificationOtpAttempts(0);
        user.setVerificationOtpLastSent(null);

        userRepository.save(user);

        return "Email verified successfully. You can now log in.";
    }

    // Resend email verification OTP
    public String resendEmailOtp(String email) {

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Account not found."
                ));

        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            return "Email is already verified.";
        }

        checkResendCooldown(user.getVerificationOtpLastSent());

        String otp = generateOtp();

        user.setVerificationOtpHash(passwordEncoder.encode(otp));
        user.setVerificationOtpExpiry(LocalDateTime.now().plusMinutes(5));
        user.setVerificationOtpAttempts(0);
        user.setVerificationOtpLastSent(LocalDateTime.now());

        userRepository.save(user);

        emailService.sendOtpEmail(user.getEmail(), otp);

        return "A new OTP has been sent to your email.";
    }

    // Forgot password: send reset OTP
    public String forgotPassword(String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Email is required."
            );
        }

        email = email.trim().toLowerCase();

        User user = userRepository.findByEmail(email).orElse(null);

        // Do not reveal whether an account exists
        if (user == null || !Boolean.TRUE.equals(user.getEmailVerified())) {
            return "If the account exists and is verified, a reset OTP will be sent.";
        }

        if (user.getResetOtpLastSent() != null
                && LocalDateTime.now().isBefore(
                user.getResetOtpLastSent().plusSeconds(60))) {
            return "If the account exists and is verified, a reset OTP will be sent.";
        }

        String otp = generateOtp();

        user.setResetOtpHash(passwordEncoder.encode(otp));
        user.setResetOtpExpiry(LocalDateTime.now().plusMinutes(5));
        user.setResetOtpAttempts(0);
        user.setResetOtpLastSent(LocalDateTime.now());

        userRepository.save(user);

        emailService.sendPasswordResetOtp(user.getEmail(), otp);

        return "If the account exists and is verified, a reset OTP will be sent.";
    }

    // Reset password using OTP
    public String resetPassword(String email, String otp, String newPassword) {

        if (email == null || email.isBlank()
                || otp == null || otp.isBlank()
                || newPassword == null || newPassword.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email, OTP and new password are required."
            );
        }

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid reset request."
                ));

        if (user.getResetOtpHash() == null
                || user.getResetOtpExpiry() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please request a password reset OTP."
            );
        }

        if (LocalDateTime.now().isAfter(user.getResetOtpExpiry())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "OTP has expired. Please request a new one."
            );
        }

        int attempts = user.getResetOtpAttempts() == null
                ? 0 : user.getResetOtpAttempts();

        if (attempts >= 5) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Maximum OTP attempts reached. Request a new OTP."
            );
        }

        if (!passwordEncoder.matches(otp, user.getResetOtpHash())) {

            user.setResetOtpAttempts(attempts + 1);
            userRepository.save(user);

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid OTP."
            );
        }

        user.setPassword(passwordEncoder.encode(newPassword));

        user.setResetOtpHash(null);
        user.setResetOtpExpiry(null);
        user.setResetOtpAttempts(0);
        user.setResetOtpLastSent(null);

        userRepository.save(user);

        return "Password reset successfully. Please log in.";
    }

    // Generate six-digit OTP
    private String generateOtp() {
        return String.format("%06d", secureRandom.nextInt(1_000_000));
    }

    // Prevent repeated OTP requests within 60 seconds
    private void checkResendCooldown(LocalDateTime lastSent) {

        if (lastSent != null
                && LocalDateTime.now().isBefore(lastSent.plusSeconds(60))) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Please wait before requesting another OTP."
            );
        }
    }

    // Get all users
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Get user by ID
    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    // Delete user
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    // Update user
    public User updateUser(Long id, User updatedUser) {

        User existingUser = userRepository.findById(id).orElse(null);

        if (existingUser == null) {
            return null;
        }

        existingUser.setName(updatedUser.getName());
        existingUser.setEmail(updatedUser.getEmail());

        if (updatedUser.getPassword() != null
                && !updatedUser.getPassword().isBlank()) {
            existingUser.setPassword(
                    passwordEncoder.encode(updatedUser.getPassword())
            );
        }

        return userRepository.save(existingUser);
    }

    // Login and generate JWT
    public String login(LoginRequest loginRequest) {

        if (loginRequest.getEmail() == null
                || loginRequest.getEmail().isBlank()
                || loginRequest.getPassword() == null
                || loginRequest.getPassword().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email and password are required."
            );
        }

        String email = loginRequest.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No account found with this email address."
                ));

        if (!passwordEncoder.matches(
                loginRequest.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Incorrect password. Please check your password."
            );
        }

        if (Boolean.FALSE.equals(user.getEmailVerified())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Please verify your email before logging in."
            );
        }

        return jwtService.generateToken(user.getEmail());
    }
}
