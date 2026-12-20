
package com.veyra.veyra.resume;

import com.veyra.veyra.profile.UserProfile;
import com.veyra.veyra.profile.UserProfileRepository;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class ATSResumeAnalysisService {

    private final ResumeRepository resumeRepository;
    private final UserProfileRepository userProfileRepository;
    private final ResumeTextExtractionService textExtractionService;

    public ATSResumeAnalysisService(
            ResumeRepository resumeRepository,
            UserProfileRepository userProfileRepository,
            ResumeTextExtractionService textExtractionService) {

        this.resumeRepository = resumeRepository;
        this.userProfileRepository = userProfileRepository;
        this.textExtractionService = textExtractionService;
    }

    private final Map<String, List<String>> jobSkills = Map.of(
            "java backend developer", List.of(
                    "java", "spring boot", "spring", "sql",
                    "hibernate", "rest api", "maven", "git"
            ),
            "full stack developer", List.of(
                    "java", "javascript", "react", "html",
                    "css", "spring boot", "sql", "rest api",
                    "git", "node.js"
            ),
            "frontend developer", List.of(
                    "javascript", "react", "html", "css",
                    "typescript", "bootstrap", "git"
            ),
            "data analyst", List.of(
                    "python", "sql", "excel", "power bi",
                    "tableau", "statistics", "data analysis"
            ),
            "software engineer", List.of(
                    "java", "python", "sql", "data structures",
                    "algorithms", "git", "rest api", "testing"
            )
    );

    public Map<String, Object> analyzeResume(
            String email,
            Long resumeId,
            String jobRole) throws IOException {

        if (jobRole == null || jobRole.isBlank()) {
            throw new IllegalArgumentException(
                    "Please provide a job role for ATS analysis."
            );
        }

        UserProfile profile = userProfileRepository
                .findByUser_Email(email)
                .orElseThrow(() -> new RuntimeException(
                        "User profile not found."
                ));

        Resume resume = resumeRepository
                .findByIdAndUserProfile(resumeId, profile)
                .orElseThrow(() -> new RuntimeException(
                        "Resume not found or access denied."
                ));

        String resumeText = textExtractionService
                .extractText(resume.getFilePath());

        if (resumeText == null || resumeText.isBlank()) {
            throw new RuntimeException(
                    "No readable text found in the PDF. "
                            + "Please upload a text-based PDF resume."
            );
        }

        String normalizedText = resumeText.toLowerCase(Locale.ROOT);

        List<String> requiredSkills = findRequiredSkills(jobRole);

        List<String> matchedSkills = requiredSkills.stream()
                .filter(skill -> containsSkill(normalizedText, skill))
                .collect(Collectors.toList());

        List<String> missingSkills = requiredSkills.stream()
                .filter(skill -> !containsSkill(normalizedText, skill))
                .collect(Collectors.toList());

        double skillMatchScore = requiredSkills.isEmpty()
                ? 0
                : (matchedSkills.size() * 100.0)
                / requiredSkills.size();

        Map<String, Object> contentAnalysis =
                calculateContentScore(normalizedText);

        int contentScore = (int) contentAnalysis.get("contentScore");

        int finalScore = (int) Math.round(
                (skillMatchScore * 0.60)
                        + (contentScore * 0.40)
        );

        List<String> suggestions = new ArrayList<>();

        if (missingSkills.size() > 0) {
            suggestions.add(
                    "Consider learning or adding relevant missing skills "
                            + "if you genuinely possess them."
            );
        }

        if (!(boolean) contentAnalysis.get("hasSummary")) {
            suggestions.add(
                    "Add a professional summary describing your "
                            + "skills and career objective."
            );
        }

        if (!(boolean) contentAnalysis.get("hasEducation")) {
            suggestions.add(
                    "Include an Education section."
            );
        }

        if (!(boolean) contentAnalysis.get("hasExperience")) {
            suggestions.add(
                    "Include Internship, Experience, or relevant "
                            + "Project details."
            );
        }

        if (!(boolean) contentAnalysis.get("hasProjects")) {
            suggestions.add(
                    "Add relevant projects with technologies "
                            + "and your contributions."
            );
        }

        if (resumeText.length() < 1000) {
            suggestions.add(
                    "Your resume text is relatively short. "
                            + "Consider adding relevant details."
            );
        }

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("resumeId", resume.getId());
        result.put("fileName", resume.getOriginalFileName());
        result.put("jobRole", jobRole);
        result.put("atsScore", finalScore);
        result.put("skillMatchScore",
                Math.round(skillMatchScore));
        result.put("contentScore", contentScore);
        result.put("requiredSkills", requiredSkills);
        result.put("matchedSkills", matchedSkills);
        result.put("missingSkills", missingSkills);
        result.put("suggestions", suggestions);
        result.put("scoreExplanation",
                "ATS score is calculated using 60% job skill match "
                        + "and 40% resume content structure. "
                        + "This is a rule-based estimate, not an "
                        + "official ATS score.");
        result.put("contentAnalysis", contentAnalysis);

        return result;
    }

    private List<String> findRequiredSkills(String jobRole) {

        String normalizedRole = jobRole
                .trim()
                .toLowerCase(Locale.ROOT);

        for (Map.Entry<String, List<String>> entry
                : jobSkills.entrySet()) {

            if (normalizedRole.equals(entry.getKey())) {
                return entry.getValue();
            }
        }

        throw new IllegalArgumentException(
                "Unsupported job role. Supported roles: "
                        + String.join(", ", jobSkills.keySet())
        );
    }

    private boolean containsSkill(
            String resumeText,
            String skill) {

        String escapedSkill = Pattern.quote(skill.toLowerCase());

        Pattern pattern = Pattern.compile(
                "(?<![a-z0-9+#.])"
                        + escapedSkill
                        + "(?![a-z0-9+#.])"
        );

        return pattern.matcher(resumeText).find();
    }

    private Map<String, Object> calculateContentScore(
            String resumeText) {

        boolean hasSummary = containsAny(
                resumeText,
                "summary",
                "objective",
                "professional summary",
                "career objective"
        );

        boolean hasEducation = containsAny(
                resumeText,
                "education",
                "academic qualification"
        );

        boolean hasExperience = containsAny(
                resumeText,
                "experience",
                "internship",
                "work history"
        );

        boolean hasProjects = containsAny(
                resumeText,
                "projects",
                "project"
        );

        boolean hasSkills = containsAny(
                resumeText,
                "skills",
                "technical skills",
                "technologies"
        );

        int score = 0;

        if (hasSummary) {
            score += 20;
        }

        if (hasEducation) {
            score += 20;
        }

        if (hasExperience) {
            score += 20;
        }

        if (hasProjects) {
            score += 20;
        }

        if (hasSkills) {
            score += 20;
        }

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("contentScore", score);
        result.put("hasSummary", hasSummary);
        result.put("hasEducation", hasEducation);
        result.put("hasExperience", hasExperience);
        result.put("hasProjects", hasProjects);
        result.put("hasSkillsSection", hasSkills);

        return result;
    }

    private boolean containsAny(
            String text,
            String... keywords) {

        for (String keyword : keywords) {
            if (text.contains(keyword)) {
                return true;
            }
        }

        return false;
    }
}
