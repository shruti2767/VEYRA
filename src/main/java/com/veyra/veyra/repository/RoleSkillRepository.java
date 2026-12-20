
package com.veyra.veyra.repository;

import com.veyra.veyra.entity.RoleSkill;
import com.veyra.veyra.job.JobRole;
import com.veyra.veyra.entity.MasterSkill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RoleSkillRepository extends JpaRepository<RoleSkill, Long> {

    List<RoleSkill> findByJobRole(JobRole jobRole);

    List<RoleSkill> findByMasterSkill(MasterSkill masterSkill);

    boolean existsByJobRoleAndMasterSkill(
            JobRole jobRole,
            MasterSkill masterSkill
    );
}
