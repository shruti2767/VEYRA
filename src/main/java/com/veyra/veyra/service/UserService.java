
package com.veyra.veyra.service;

import com.veyra.veyra.dto.LoginRequest;
import com.veyra.veyra.entity.RoadmapProgress;
import com.veyra.veyra.entity.Skill;
import com.veyra.veyra.entity.User;
import com.veyra.veyra.entity.WorkExperience;
import com.veyra.veyra.profile.UserProfile;
import com.veyra.veyra.repository.UserRepository;
import com.veyra.veyra.resume.Resume;
import com.veyra.veyra.security.JwtService;

import jakarta.persistence.EntityManager;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final EntityManager entityManager;

    private final SecureRandom secureRandom = new SecureRandom();

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailService emailService,
            EntityManager entityManager) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
        this.entityManager = entityManager;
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

    // Create a profile if one does not already exist
    private void ensureUserProfile(User user) {

        Long count = entityManager.createQuery(
                        "SELECT COUNT(p) FROM UserProfile p WHERE p.user.id = :userId",
                        Long.class
                ).setParameter("userId", user.getId())
                .getSingleResult();

        if (count == 0) {
            UserProfile profile = new UserProfile();
            profile.setUser(user);
            entityManager.persist(profile);
        }
    }

    // Verify email OTP and create user profile
    @Transactional
    public String verifyEmailOtp(String email, String otp) {

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found."
                ));

        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            ensureUserProfile(user);
            return "Email is already verified.";
        }

        if (user.getVerificationOtpHash() == null
                || user.getVerificationOtpExpiry() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please request a new OTP."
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
                    HttpStatus.BAD_REQUEST,
                    "Invalid OTP. Please try again."
            );
        }

        user.setEmailVerified(true);
        user.setVerificationOtpHash(null);
        user.setVerificationOtpExpiry(null);
        user.setVerificationOtpAttempts(0);
        user.setVerificationOtpLastSent(null);

        userRepository.save(user);

        ensureUserProfile(user);

        return "Email verified successfully. You can now log in.";
    }

    // Resend email verification OTP
    public String resendEmailOtp(String email) {

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found."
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
                    HttpStatus.BAD_REQUEST,
                    "Email is required."
            );
        }

        email = email.trim().toLowerCase();

        User user = userRepository.findByEmail(email).orElse(null);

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
    public String resetPassword(
            String email,
            String otp,
            String newPassword) {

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
                        HttpStatus.BAD_REQUEST,
                        "Invalid reset request."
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
                    "OTP has expired. Please request a new OTP."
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
                    HttpStatus.BAD_REQUEST,
                    "Invalid OTP."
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

    // Existing ID-based deletion method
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

    // Permanently delete the currently authenticated user's account
    @Transactional
    public String deleteMyAccount(String email, String currentPassword) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in to continue."
            );
        }

        if (currentPassword == null || currentPassword.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Current password is required."
            );
        }

        String normalizedEmail = email.trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found."
                ));

        if (!passwordEncoder.matches(
                currentPassword, user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Incorrect password."
            );
        }

        List<UserProfile> profiles = entityManager.createQuery(
                        "SELECT p FROM UserProfile p WHERE p.user.id = :userId",
                        UserProfile.class)
                .setParameter("userId", user.getId())
                .getResultList();

        List<Path> resumeFiles = new ArrayList<>();

        Path uploadDirectory = Paths.get("uploads", "resumes")
                .toAbsolutePath()
                .normalize();

        for (UserProfile profile : profiles) {

            // Fetch only resume file paths, not complete Resume entities
            List<String> resumeFilePaths = entityManager.createQuery(
                            "SELECT r.filePath FROM Resume r WHERE r.userProfile.id = :profileId",
                            String.class)
                    .setParameter("profileId", profile.getId())
                    .getResultList();

            // Collect uploaded files for cleanup after transaction commit
            for (String storedPath : resumeFilePaths) {

                if (storedPath == null || storedPath.isBlank()) {
                    continue;
                }

                Path filePath = Paths.get(storedPath)
                        .toAbsolutePath()
                        .normalize();

                if (filePath.startsWith(uploadDirectory)) {
                    resumeFiles.add(filePath);
                }
            }

            // Delete resume database records
            entityManager.createQuery(
                            "DELETE FROM Resume r WHERE r.userProfile.id = :profileId")
                    .setParameter("profileId", profile.getId())
                    .executeUpdate();

            // Delete work experiences
            entityManager.createQuery(
                            "DELETE FROM WorkExperience w WHERE w.userProfile.id = :profileId")
                    .setParameter("profileId", profile.getId())
                    .executeUpdate();

            // Delete user profile
            entityManager.remove(profile);
        }

        // Delete career readiness reports
        entityManager.createQuery(
                        "DELETE FROM CareerReadinessReport c WHERE LOWER(c.userEmail) = :email")
                .setParameter("email", normalizedEmail)
                .executeUpdate();

        // Delete user skills
        entityManager.createQuery(
                        "DELETE FROM Skill s WHERE s.user.id = :userId")
                .setParameter("userId", user.getId())
                .executeUpdate();

        // Delete job applications
        entityManager.createQuery(
                        "DELETE FROM JobApplication j WHERE LOWER(j.userEmail) = :email")
                .setParameter("email", normalizedEmail)
                .executeUpdate();

        // Delete roadmap progress
        entityManager.createQuery(
                        "DELETE FROM RoadmapProgress r WHERE LOWER(r.userEmail) = :email")
                .setParameter("email", normalizedEmail)
                .executeUpdate();

        // Delete user account
        userRepository.delete(user);

        // Delete resume files only after the database transaction succeeds
        if (!resumeFiles.isEmpty()) {

            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {

                        @Override
                        public void afterCommit() {

                            for (Path filePath : resumeFiles) {
                                try {
                                    Files.deleteIfExists(filePath);
                                } catch (IOException ignored) {
                                    // File cleanup can be retried separately.
                                }
                            }
                        }
                    }
            );
        }

        return "Your account and associated data have been permanently deleted.";
    }
}
