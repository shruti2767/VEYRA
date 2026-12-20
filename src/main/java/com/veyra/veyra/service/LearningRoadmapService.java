package com.veyra.veyra.service;

import com.veyra.veyra.entity.RoadmapProgress;
import com.veyra.veyra.repository.RoadmapProgressRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class LearningRoadmapService {

    private final SkillService skillService;
    private final RoadmapProgressRepository progressRepository;

    public LearningRoadmapService(
            SkillService skillService,
            RoadmapProgressRepository progressRepository) {

        this.skillService = skillService;
        this.progressRepository = progressRepository;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> generateRoadmap(
            String email, String jobRole) {

        Map<String, Object> gap =
                skillService.analyzeSkillGap(email, jobRole);

        List<String> requiredSkills =
                (List<String>) gap.get("requiredSkills");

        List<String> missingSkills =
                (List<String>) gap.get("missingSkills");

        List<String> matchedSkills =
                (List<String>) gap.get("matchedSkills");

        if (requiredSkills == null || missingSkills == null) {
            throw new IllegalStateException(
                    "Skill gap analysis returned incomplete data.");
        }

        if (matchedSkills == null) {
            matchedSkills = Collections.emptyList();
        }

        List<RoadmapProgress> savedProgress =
                progressRepository.findByUserEmailAndJobRole(
                        email, jobRole
                );

        Map<String, String> savedStatuses = new HashMap<>();

        for (RoadmapProgress progress : savedProgress) {
            savedStatuses.put(
                    progress.getSkill().toLowerCase().trim(),
                    progress.getStatus()
            );
        }

        Set<String> matchedSkillSet = new HashSet<>();

        for (String skill : matchedSkills) {
            matchedSkillSet.add(skill.toLowerCase().trim());
        }

        List<Map<String, Object>> roadmap = new ArrayList<>();

        int step = 1;
        int completedCount = 0;

        List<String> remainingSkills = new ArrayList<>();

        for (String skill : requiredSkills) {

            String key = skill.toLowerCase().trim();

            String status = savedStatuses.getOrDefault(
                    key,
                    matchedSkillSet.contains(key)
                            ? "COMPLETED"
                            : "NOT_STARTED"
            );

            // A skill already present in the user's profile
            // is considered completed.
            if (matchedSkillSet.contains(key)) {
                status = "COMPLETED";
            }

            if ("COMPLETED".equals(status)) {
                completedCount++;
            } else {
                remainingSkills.add(skill);
            }

            Map<String, Object> item = new LinkedHashMap<>();

            item.put("step", step++);
            item.put("skill", skill);
            item.put("status", status);
            item.put("priority", "RECOMMENDED");
            item.put(
                    "action",
                    "Learn " + skill
                            + ", practise it with a practical exercise, "
                            + "and add evidence of your learning."
            );

            roadmap.add(item);
        }

        double completionPercentage =
                requiredSkills.isEmpty()
                        ? 100.0
                        : Math.round(
                        completedCount * 1000.0
                                / requiredSkills.size()
                ) / 10.0;

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("jobRole", jobRole);
        result.put("totalRequiredSkills", requiredSkills.size());
        result.put("alreadyMatchedSkills", matchedSkills);
        result.put("remainingSkills", remainingSkills);
        result.put("totalRoadmapSteps", roadmap.size());
        result.put("completedSteps", completedCount);
        result.put("roadmap", roadmap);
        result.put("completionPercentage", completionPercentage);

        result.put(
                "explanation",
                "This roadmap displays all skills required for your selected "
                        + "job role. Your saved roadmap progress and profile "
                        + "skills are used to calculate completion."
        );

        return result;
    }
}