
package com.veyra.veyra.entity;

import jakarta.persistence.*;

@Entity
@Table(
        name = "roadmap_progress",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_role_skill",
                        columnNames = {"user_email", "job_role", "skill"}
                )
        }
)
public class RoadmapProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_email", nullable = false)
    private String userEmail;

    @Column(name = "job_role", nullable = false)
    private String jobRole;

    @Column(nullable = false)
    private String skill;

    @Column(nullable = false)
    private String status;

    public RoadmapProgress() {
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

    public String getJobRole() {
        return jobRole;
    }

    public void setJobRole(String jobRole) {
        this.jobRole = jobRole;
    }

    public String getSkill() {
        return skill;
    }

    public void setSkill(String skill) {
        this.skill = skill;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
