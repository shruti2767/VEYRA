
package com.veyra.veyra.resume;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "career_readiness_reports")
public class CareerReadinessReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String userEmail;

    @Column(nullable = false)
    private Long resumeId;

    @Column(nullable = false)
    private Long jobRoleId;

    @Column(nullable = false)
    private String roleTitle;

    @Column(length = 3000)
    private String requiredSkills;

    @Column(length = 3000)
    private String matchedSkills;

    @Column(length = 3000)
    private String missingSkills;

    private double matchPercentage;

    private LocalDateTime analyzedAt;

    public CareerReadinessReport() {
    }

    @PrePersist
    public void setAnalyzedAt() {
        if (analyzedAt == null) {
            analyzedAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public Long getResumeId() {
        return resumeId;
    }

    public void setResumeId(Long resumeId) {
        this.resumeId = resumeId;
    }

    public Long getJobRoleId() {
        return jobRoleId;
    }

    public void setJobRoleId(Long jobRoleId) {
        this.jobRoleId = jobRoleId;
    }

    public String getRoleTitle() {
        return roleTitle;
    }

    public void setRoleTitle(String roleTitle) {
        this.roleTitle = roleTitle;
    }

    public String getRequiredSkills() {
        return requiredSkills;
    }

    public void setRequiredSkills(String requiredSkills) {
        this.requiredSkills = requiredSkills;
    }

    public String getMatchedSkills() {
        return matchedSkills;
    }

    public void setMatchedSkills(String matchedSkills) {
        this.matchedSkills = matchedSkills;
    }

    public String getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(String missingSkills) {
        this.missingSkills = missingSkills;
    }

    public double getMatchPercentage() {
        return matchPercentage;
    }

    public void setMatchPercentage(double matchPercentage) {
        this.matchPercentage = matchPercentage;
    }

    public LocalDateTime getAnalyzedAt() {
        return analyzedAt;
    }
}