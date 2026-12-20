
package com.veyra.veyra.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonProperty;
@Entity
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String email;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    // Email verification
    private Boolean emailVerified = true;

    @JsonIgnore
    private String verificationOtpHash;

    @JsonIgnore
    private LocalDateTime verificationOtpExpiry;

    @JsonIgnore
    private Integer verificationOtpAttempts = 0;

    @JsonIgnore
    private LocalDateTime verificationOtpLastSent;

    // Password reset
    @JsonIgnore
    private String resetOtpHash;

    @JsonIgnore
    private LocalDateTime resetOtpExpiry;

    @JsonIgnore
    private Integer resetOtpAttempts = 0;

    @JsonIgnore
    private LocalDateTime resetOtpLastSent;

    public User() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Boolean getEmailVerified() {
        return emailVerified;
    }

    public void setEmailVerified(Boolean emailVerified) {
        this.emailVerified = emailVerified;
    }

    public String getVerificationOtpHash() {
        return verificationOtpHash;
    }

    public void setVerificationOtpHash(String verificationOtpHash) {
        this.verificationOtpHash = verificationOtpHash;
    }

    public LocalDateTime getVerificationOtpExpiry() {
        return verificationOtpExpiry;
    }

    public void setVerificationOtpExpiry(LocalDateTime verificationOtpExpiry) {
        this.verificationOtpExpiry = verificationOtpExpiry;
    }

    public Integer getVerificationOtpAttempts() {
        return verificationOtpAttempts;
    }

    public void setVerificationOtpAttempts(Integer verificationOtpAttempts) {
        this.verificationOtpAttempts = verificationOtpAttempts;
    }

    public LocalDateTime getVerificationOtpLastSent() {
        return verificationOtpLastSent;
    }

    public void setVerificationOtpLastSent(LocalDateTime verificationOtpLastSent) {
        this.verificationOtpLastSent = verificationOtpLastSent;
    }

    public String getResetOtpHash() {
        return resetOtpHash;
    }

    public void setResetOtpHash(String resetOtpHash) {
        this.resetOtpHash = resetOtpHash;
    }

    public LocalDateTime getResetOtpExpiry() {
        return resetOtpExpiry;
    }

    public void setResetOtpExpiry(LocalDateTime resetOtpExpiry) {
        this.resetOtpExpiry = resetOtpExpiry;
    }

    public Integer getResetOtpAttempts() {
        return resetOtpAttempts;
    }

    public void setResetOtpAttempts(Integer resetOtpAttempts) {
        this.resetOtpAttempts = resetOtpAttempts;
    }

    public LocalDateTime getResetOtpLastSent() {
        return resetOtpLastSent;
    }

    public void setResetOtpLastSent(LocalDateTime resetOtpLastSent) {
        this.resetOtpLastSent = resetOtpLastSent;
    }
}
