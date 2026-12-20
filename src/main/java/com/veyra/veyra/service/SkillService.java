
package com.veyra.veyra.service;

import com.veyra.veyra.entity.Skill;
import com.veyra.veyra.entity.User;
import com.veyra.veyra.job.JobRole;
import com.veyra.veyra.job.JobRoleRepository;
import com.veyra.veyra.repository.SkillRepository;
import com.veyra.veyra.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.HashSet;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Locale;

@Service
public class SkillService {

    private final SkillRepository skillRepository;
    private final UserRepository userRepository;
    private final JobRoleRepository jobRoleRepository;

    public SkillService(
            SkillRepository skillRepository,
            UserRepository userRepository,
            JobRoleRepository jobRoleRepository) {

        this.skillRepository = skillRepository;
        this.userRepository = userRepository;
        this.jobRoleRepository = jobRoleRepository;
    }

    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found."
                ));
    }
    @Transactional
    public void addCompletedRoadmapSkill(String email, String skillName) {

        if (skillName == null || skillName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Skill name cannot be empty."
            );
        }

        User user = getUser(email);
        String cleanedSkillName = skillName.trim();

        boolean alreadyExists =
                skillRepository.existsBySkillNameIgnoreCaseAndUser(
                        cleanedSkillName,
                        user
                );

        if (alreadyExists) {
            return;
        }

        Skill skill = new Skill();
        skill.setSkillName(cleanedSkillName);
        skill.setCategory("Technical");
        skill.setProficiency("Beginner");
        skill.setYearsOfExperience(0);
        skill.setUser(user);

        skillRepository.save(skill);
    }

    private void validateSkill(Skill skill) {

        if (skill.getSkillName() == null ||
                skill.getSkillName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter the skill name."
            );
        }

        if (skill.getCategory() == null ||
                skill.getCategory().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a skill category."
            );
        }

        if (skill.getProficiency() == null ||
                skill.getProficiency().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select your proficiency level."
            );
        }

        if (skill.getYearsOfExperience() == null) {
            skill.setYearsOfExperience(0);
        }

        if (skill.getYearsOfExperience() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Years of experience cannot be negative."
            );
        }

        if (skill.getYearsOfExperience() > 50) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid number of years."
            );
        }

        if (skill.getYearsOfExperience() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Years of experience cannot be negative."
            );
        }

        if (skill.getYearsOfExperience() > 50) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid number of years."
            );
        }

        skill.setSkillName(skill.getSkillName().trim());
        skill.setCategory(skill.getCategory().trim());
        skill.setProficiency(skill.getProficiency().trim());
    }

    @Transactional
    public Skill createSkill(String email, Skill skill) {

        validateSkill(skill);

        User user = getUser(email);

        boolean alreadyExists =
                skillRepository.existsBySkillNameIgnoreCaseAndUser(
                        skill.getSkillName(),
                        user
                );

        if (alreadyExists) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This skill has already been added."
            );
        }

        skill.setId(null);
        skill.setUser(user);

        return skillRepository.save(skill);
    }

    @Transactional(readOnly = true)
    public List<Skill> getMySkills(String email) {

        User user = getUser(email);

        return skillRepository.findByUser(user);
    }

    @Transactional
    public Skill updateSkill(
            String email,
            Long id,
            Skill updatedSkill) {

        validateSkill(updatedSkill);

        User user = getUser(email);

        Skill existingSkill =
                skillRepository.findById(id)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Skill not found."
                                )
                        );

        if (!existingSkill.getUser()
                .getId()
                .equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot update this skill."
            );
        }

        existingSkill.setSkillName(updatedSkill.getSkillName());
        existingSkill.setCategory(updatedSkill.getCategory());
        existingSkill.setProficiency(updatedSkill.getProficiency());
        existingSkill.setYearsOfExperience(
                updatedSkill.getYearsOfExperience()
        );

        return skillRepository.save(existingSkill);
    }

    @Transactional
    public void deleteSkill(String email, Long id) {

        User user = getUser(email);

        Skill existingSkill =
                skillRepository.findById(id)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Skill not found."
                                )
                        );

        if (!existingSkill.getUser()
                .getId()
                .equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot delete this skill."
            );
        }

        skillRepository.delete(existingSkill);
    }

    // DATABASE-DRIVEN SKILL GAP ANALYSIS

    @Transactional(readOnly = true)
    public Map<String, Object> analyzeSkillGap(
            String email,
            String jobRoleTitle) {

        User user = getUser(email);

        JobRole jobRole = jobRoleRepository
                .findByTitleIgnoreCase(jobRoleTitle.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job role not found in the catalogue."
                ));

        // Read required skills directly from job_roles.required_skills
        String requiredSkillsData = jobRole.getRequiredSkills();

        if (requiredSkillsData == null ||
                requiredSkillsData.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "No required skills found for this job role."
            );
        }

        List<String> requiredSkills = new ArrayList<>();

        for (String skill : requiredSkillsData.split(",")) {

            String cleanedSkill = skill.trim();

            if (!cleanedSkill.isEmpty() &&
                    requiredSkills.stream().noneMatch(
                            existing -> existing.equalsIgnoreCase(cleanedSkill))) {

                requiredSkills.add(cleanedSkill);
            }
        }

        if (requiredSkills.isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "No valid required skills found for this job role."
            );
        }

        List<Skill> userSkills = skillRepository.findByUser(user);

        Set<String> userSkillNames = new HashSet<>();

        for (Skill skill : userSkills) {

            userSkillNames.add(
                    skill.getSkillName()
                            .trim()
                            .toLowerCase(Locale.ROOT)
            );
        }

        List<String> matchedSkills = new ArrayList<>();
        List<String> missingSkills = new ArrayList<>();
        List<String> recommendations = new ArrayList<>();

        for (String skillName : requiredSkills) {

            if (userSkillNames.contains(
                    skillName.trim().toLowerCase(Locale.ROOT))) {

                matchedSkills.add(skillName);

            } else {

                missingSkills.add(skillName);

                recommendations.add(
                        "Learn " + skillName +
                                " and add it to your skills after gaining practical experience."
                );
            }
        }

        int totalRequired = requiredSkills.size();
        int matchedCount = matchedSkills.size();
        int missingCount = missingSkills.size();

        double matchPercentage = totalRequired == 0
                ? 0
                : Math.round(
                (matchedCount * 100.0 / totalRequired) * 10.0
        ) / 10.0;

        double gapPercentage =
                Math.round((100.0 - matchPercentage) * 10.0) / 10.0;

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("jobRole", jobRole.getTitle());
        result.put("requiredSkills", requiredSkills);

        result.put(
                "userSkills",
                userSkills.stream()
                        .map(Skill::getSkillName)
                        .toList()
        );

        result.put("matchedSkills", matchedSkills);
        result.put("missingSkills", missingSkills);
        result.put("totalRequiredSkills", totalRequired);
        result.put("matchedSkillCount", matchedCount);
        result.put("missingSkillCount", missingCount);
        result.put("skillMatchPercentage", matchPercentage);
        result.put("skillGapPercentage", gapPercentage);
        result.put("recommendations", recommendations);

        result.put(
                "explanation",
                "This analysis compares skills saved in your VEYRA profile " +
                        "with the selected job role requirements stored in the database. " +
                        "A missing skill means it has not been added to your profile; " +
                        "it does not prove that you do not know that skill."
        );

        return result;
    }

    @Transactional(readOnly = true)
    public List<String> getAvailableJobRoles() {

        return jobRoleRepository.findAll()
                .stream()
                .map(JobRole::getTitle)
                .toList();
    }
}
