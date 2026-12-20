
package com.veyra.veyra.job;

import com.veyra.veyra.resume.*;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/job-roles")
public class CustomReadinessController {

    private final JobRoleRepository jobRoleRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeTextExtractionService textService;
    private final ResumeSkillExtractionService skillService;
    private final CareerReadinessService readinessService;

    public CustomReadinessController(
            JobRoleRepository jobRoleRepository,
            ResumeRepository resumeRepository,
            ResumeTextExtractionService textService,
            ResumeSkillExtractionService skillService,
            CareerReadinessService readinessService) {
        this.jobRoleRepository = jobRoleRepository;
        this.resumeRepository = resumeRepository;
        this.textService = textService;
        this.skillService = skillService;
        this.readinessService = readinessService;
    }

    @GetMapping("/{roleId}/resume/{resumeId}/readiness")
    public Map<String, Object> analyze(
            @PathVariable Long roleId,
            @PathVariable Long resumeId,
            @AuthenticationPrincipal UserDetails userDetails)
            throws IOException {

        JobRole role = jobRoleRepository.findById(roleId)
                .orElseThrow(() ->
                        new RuntimeException("Job role not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() ->
                        new RuntimeException("Resume not found"));

        if (userDetails == null ||
                !resume.getUserProfile().getUser().getEmail()
                        .equals(userDetails.getUsername())) {
            throw new RuntimeException(
                    "You are not authorized to access this resume");
        }

        String text = textService.extractText(resume.getFilePath());
        List<String> skills = skillService.extractSkills(text);

        List<String> requiredSkills = Arrays.stream(
                        role.getRequiredSkills().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();

        return readinessService.analyzeCustomRole(
                skills, requiredSkills, role.getTitle());
    }
}