package com.veyra.veyra.resume;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class ResumeSkillExtractionService {

    private final List<String> skills = List.of(
            "Java",
            "Python",
            "C",
            "C++",
            "JavaScript",
            "TypeScript",
            "HTML",
            "CSS",
            "React",
            "Node.js",
            "Express",
            "Spring Boot",
            "MySQL",
            "MongoDB",
            "SQL",
            "Redis",
            "Git",
            "GitHub",
            "Docker",
            "AWS",
            "Machine Learning",
            "Artificial Intelligence",
            "Data Structures",
            "Algorithms",
            "REST API",
            "Bootstrap"
    );

    public List<String> extractSkills(String resumeText) {
        if (resumeText == null || resumeText.isBlank()) {
            return List.of();
        }

        List<String> foundSkills = new ArrayList<>();
        String text = resumeText.toLowerCase(Locale.ROOT);

        for (String skill : skills) {
            if (text.contains(skill.toLowerCase(Locale.ROOT))) {
                foundSkills.add(skill);
            }
        }

        return foundSkills;
    }
}