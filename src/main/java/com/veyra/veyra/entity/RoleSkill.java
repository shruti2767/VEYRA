
package com.veyra.veyra.entity;
import com.veyra.veyra.job.JobRole;
import com.veyra.veyra.job.JobRole;
import com.veyra.veyra.entity.MasterSkill;
import jakarta.persistence.*;


@Entity
@Table(
        name = "role_skills",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"job_role_id", "master_skill_id"}
                )
        }
)
public class RoleSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_role_id", nullable = false)
    private JobRole jobRole;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "master_skill_id", nullable = false)
    private MasterSkill masterSkill;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SkillImportance importance = SkillImportance.CORE;

    private Integer weight = 1;

    public RoleSkill() {
    }

    public Long getId() {
        return id;
    }

    public JobRole getJobRole() {
        return jobRole;
    }

    public void setJobRole(JobRole jobRole) {
        this.jobRole = jobRole;
    }

    public MasterSkill getMasterSkill() {
        return masterSkill;
    }

    public void setMasterSkill(MasterSkill masterSkill) {
        this.masterSkill = masterSkill;
    }

    public SkillImportance getImportance() {
        return importance;
    }

    public void setImportance(SkillImportance importance) {
        this.importance = importance;
    }

    public Integer getWeight() {
        return weight;
    }

    public void setWeight(Integer weight) {
        this.weight = weight;
    }

    public enum SkillImportance {
        CORE,
        ADDITIONAL,
        ADVANCED
    }
}
