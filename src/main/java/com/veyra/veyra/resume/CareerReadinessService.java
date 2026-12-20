
package com.veyra.veyra.resume;

import com.veyra.veyra.entity.WorkExperience;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class CareerReadinessService {

    public Map<String, Object> analyze(
            String role,
            List<String> requiredSkills,
            List<String> profileMatchedSkills,
            List<String> resumeSkills,
            List<WorkExperience> experiences) {

        Set<String> normalizedResumeSkills = normalize(resumeSkills);
        Set<String> normalizedProfileSkills = normalize(profileMatchedSkills);

        List<String> resumeMatched = requiredSkills.stream()
                .filter(s -> normalizedResumeSkills.contains(normalizeOne(s)))
                .toList();

        List<String> resumeMissing = requiredSkills.stream()
                .filter(s -> !normalizedResumeSkills.contains(normalizeOne(s)))
                .toList();

        List<String> profileMatched = requiredSkills.stream()
                .filter(s -> normalizedProfileSkills.contains(normalizeOne(s)))
                .toList();

        List<String> profileMissing = requiredSkills.stream()
                .filter(s -> !normalizedProfileSkills.contains(normalizeOne(s)))
                .toList();

        double profileScore = percentage(
                profileMatched.size(), requiredSkills.size());

        double resumeScore = percentage(
                resumeMatched.size(), requiredSkills.size());

        double experienceScore = calculateExperienceScore(experiences);

        // Profile skills: 50%, resume skills: 30%, experience evidence: 20%.
        double overallScore = Math.round(
                profileScore * 0.50
                        + resumeScore * 0.30
                        + experienceScore * 0.20
        );

        List<String> recommendations = new ArrayList<>();

        if (!profileMissing.isEmpty()) {
            recommendations.add(
                    "Develop and add these missing profile skills: "
                            + String.join(", ", profileMissing)
            );
        }

        if (!resumeMissing.isEmpty()) {
            recommendations.add(
                    "If you have these skills, include relevant evidence "
                            + "in your resume: " + String.join(", ", resumeMissing)
            );
        }

        if (experiences == null || experiences.isEmpty()) {
            recommendations.add(
                    "Add your internship, employment or project experience "
                            + "to your VEYRA profile."
            );
        } else if (experienceScore < 100) {
            recommendations.add(
                    "Improve your experience entries by adding detailed "
                            + "responsibilities and descriptions."
            );
        }

        if (recommendations.isEmpty()) {
            recommendations.add(
                    "Continue improving your practical projects and "
                            + "keep your resume and profile updated."
            );
        }

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("role", role);
        result.put("overallReadinessScore", overallScore);
        result.put("profileSkillReadiness", profileScore);
        result.put("resumeSkillReadiness", resumeScore);
        result.put("experienceReadiness", experienceScore);
        result.put("totalRequiredSkills", requiredSkills.size());
        result.put("profileMatchedSkills", profileMatched);
        result.put("profileMissingSkills", profileMissing);
        result.put("resumeMatchedSkills", resumeMatched);
        result.put("resumeMissingSkills", resumeMissing);
        result.put("totalExperienceEntries",
                experiences == null ? 0 : experiences.size());
        result.put("recommendations", recommendations);

        result.put(
                "scoreExplanation",
                "This is a rule-based career readiness estimate. "
                        + "Profile skill coverage contributes 50%, "
                        + "resume skill coverage contributes 30%, "
                        + "and experience record completeness contributes 20%. "
                        + "It is not a guaranteed measure of employability."
        );

        return result;
    }

    // Supports custom job-role readiness analysis.
    public Map<String, Object> analyzeCustomRole(
            List<String> resumeSkills,
            List<String> requiredSkills,
            String role) {

        Set<String> normalizedResumeSkills = normalize(resumeSkills);

        List<String> matchedSkills = requiredSkills.stream()
                .filter(skill ->
                        normalizedResumeSkills.contains(normalizeOne(skill)))
                .toList();

        List<String> missingSkills = requiredSkills.stream()
                .filter(skill ->
                        !normalizedResumeSkills.contains(normalizeOne(skill)))
                .toList();

        double matchPercentage = percentage(
                matchedSkills.size(), requiredSkills.size());

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("role", role);
        result.put("totalRequiredSkills", requiredSkills.size());
        result.put("matchedSkills", matchedSkills);
        result.put("missingSkills", missingSkills);
        result.put("matchPercentage", matchPercentage);

        result.put("recommendations",
                missingSkills.isEmpty()
                        ? List.of("Continue building practical projects and improving your skills.")
                        : List.of("Focus on learning and practising: "
                        + String.join(", ", missingSkills)));

        return result;
    }

    private Set<String> normalize(List<String> skills) {
        if (skills == null) {
            return Collections.emptySet();
        }

        return skills.stream()
                .filter(Objects::nonNull)
                .map(this::normalizeOne)
                .collect(Collectors.toSet());
    }

    private String normalizeOne(String value) {
        return value == null
                ? ""
                : value.trim().toLowerCase(Locale.ROOT);
    }

    private double percentage(int matched, int total) {
        if (total == 0) {
            return 0.0;
        }

        return Math.round(matched * 10000.0 / total) / 100.0;
    }

    private double calculateExperienceScore(
            List<WorkExperience> experiences) {

        if (experiences == null || experiences.isEmpty()) {
            return 0.0;
        }

        int possibleFields = experiences.size() * 4;
        int completedFields = 0;

        for (WorkExperience experience : experiences) {
            if (hasText(experience.getJobTitle())) {
                completedFields++;
            }

            if (hasText(experience.getCompanyName())) {
                completedFields++;
            }

            if (hasText(experience.getStartDate())) {
                completedFields++;
            }

            if (hasText(experience.getDescription())) {
                completedFields++;
            }
        }

        return percentage(completedFields, possibleFields);
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
