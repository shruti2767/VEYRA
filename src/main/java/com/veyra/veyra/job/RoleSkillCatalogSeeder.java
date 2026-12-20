
package com.veyra.veyra.job;

import com.veyra.veyra.entity.MasterSkill;
import com.veyra.veyra.entity.RoleSkill;
import com.veyra.veyra.repository.MasterSkillRepository;
import com.veyra.veyra.repository.RoleSkillRepository;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class RoleSkillCatalogSeeder {

    private final JobRoleRepository jobRoleRepository;
    private final MasterSkillRepository masterSkillRepository;
    private final RoleSkillRepository roleSkillRepository;

    public RoleSkillCatalogSeeder(
            JobRoleRepository jobRoleRepository,
            MasterSkillRepository masterSkillRepository,
            RoleSkillRepository roleSkillRepository) {

        this.jobRoleRepository = jobRoleRepository;
        this.masterSkillRepository = masterSkillRepository;
        this.roleSkillRepository = roleSkillRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void migrateExistingRoleSkills() {

        List<JobRole> jobRoles = jobRoleRepository.findAll();

        int migratedCount = 0;

        for (JobRole jobRole : jobRoles) {

            if (jobRole.getRequiredSkills() == null ||
                    jobRole.getRequiredSkills().isBlank()) {
                continue;
            }

            String[] skills = jobRole.getRequiredSkills().split(",");

            for (String skillName : skills) {

                String cleanName = skillName.trim();

                if (cleanName.isEmpty()) {
                    continue;
                }

                MasterSkill masterSkill =
                        masterSkillRepository
                                .findBySkillNameIgnoreCase(cleanName)
                                .orElseGet(() -> {
                                    MasterSkill newSkill = new MasterSkill();
                                    newSkill.setSkillName(cleanName);
                                    newSkill.setCategory("General");
                                    newSkill.setDescription(
                                            "Skill migrated from existing job-role requirements."
                                    );
                                    newSkill.setActive(true);

                                    return masterSkillRepository.save(newSkill);
                                });

                if (!roleSkillRepository.existsByJobRoleAndMasterSkill(
                        jobRole, masterSkill)) {

                    RoleSkill roleSkill = new RoleSkill();
                    roleSkill.setJobRole(jobRole);
                    roleSkill.setMasterSkill(masterSkill);
                    roleSkill.setImportance(
                            RoleSkill.SkillImportance.CORE
                    );
                    roleSkill.setWeight(1);

                    roleSkillRepository.save(roleSkill);
                    migratedCount++;
                }
            }
        }

        System.out.println(
                "VEYRA catalogue migration completed. New role-skill mappings: "
                        + migratedCount
        );
    }
}
