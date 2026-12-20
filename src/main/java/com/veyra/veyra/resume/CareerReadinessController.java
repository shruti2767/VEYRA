package com.veyra.veyra.resume;

import com.veyra.veyra.entity.WorkExperience;
import com.veyra.veyra.job.JobRole;
import com.veyra.veyra.job.JobRoleRepository;
import com.veyra.veyra.service.SkillService;
import com.veyra.veyra.service.WorkExperienceService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.*;

@RestController
@RequestMapping("/api/resumes")
public class CareerReadinessController {

    private final ResumeRepository resumeRepository;
    private final ResumeTextExtractionService textExtractionService;
    private final ResumeSkillExtractionService skillExtractionService;
    private final CareerReadinessService careerReadinessService;
    private final JobRoleRepository jobRoleRepository;
    private final SkillService skillService;
    private final WorkExperienceService workExperienceService;
    private final CareerReadinessReportService reportService;

    public CareerReadinessController(
            ResumeRepository resumeRepository,
            ResumeTextExtractionService textExtractionService,
            ResumeSkillExtractionService skillExtractionService,
            CareerReadinessService careerReadinessService,
            JobRoleRepository jobRoleRepository,
            SkillService skillService,
            WorkExperienceService workExperienceService,
            CareerReadinessReportService reportService) {

        this.resumeRepository = resumeRepository;
        this.textExtractionService = textExtractionService;
        this.skillExtractionService = skillExtractionService;
        this.careerReadinessService = careerReadinessService;
        this.jobRoleRepository = jobRoleRepository;
        this.skillService = skillService;
        this.workExperienceService = workExperienceService;
        this.reportService = reportService;
    }

    @GetMapping("/{id}/readiness")
    public Map<String, Object> analyzeReadiness(
            @PathVariable Long id,
            @RequestParam String role,
            @AuthenticationPrincipal UserDetails userDetails)
            throws IOException {

        if (userDetails == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in to continue."
            );
        }

        String email = userDetails.getUsername();

        Resume resume = resumeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resume not found."
                ));

        if (resume.getUserProfile() == null
                || resume.getUserProfile().getUser() == null
                || !email.equals(
                resume.getUserProfile().getUser().getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to access this resume."
            );
        }

        JobRole jobRole = jobRoleRepository.findByTitleIgnoreCase(role)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Selected job role was not found."
                ));

        List<String> requiredSkills = Arrays.stream(
                        jobRole.getRequiredSkills().split(","))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .distinct()
                .toList();

        String resumeText =
                textExtractionService.extractText(resume.getFilePath());

        List<String> resumeSkills =
                skillExtractionService.extractSkills(resumeText);

        Map<String, Object> gap =
                skillService.analyzeSkillGap(email, jobRole.getTitle());

        List<String> profileMatchedSkills =
                (List<String>) gap.get("matchedSkills");

        if (profileMatchedSkills == null) {
            profileMatchedSkills = Collections.emptyList();
        }

        List<WorkExperience> experiences =
                workExperienceService.getMyExperiences(email);

        Map<String, Object> result =
                careerReadinessService.analyze(
                        jobRole.getTitle(),
                        requiredSkills,
                        profileMatchedSkills,
                        resumeSkills,
                        experiences
                );

        // Save the resume skill analysis in report history.
        CareerReadinessReport report = new CareerReadinessReport();

        report.setUserEmail(email);
        report.setResumeId(resume.getId());
        report.setJobRoleId(jobRole.getId());
        report.setRoleTitle(jobRole.getTitle());

        report.setRequiredSkills(String.join(", ", requiredSkills));
        report.setMatchedSkills(
                String.join(", ", (List<String>) result.get("resumeMatchedSkills"))
        );
        report.setMissingSkills(
                String.join(", ", (List<String>) result.get("resumeMissingSkills"))
        );

        report.setMatchPercentage(
                ((Number) result.get("overallReadinessScore")).doubleValue()
        );

        CareerReadinessReport savedReport =
                reportService.saveReport(report);

        result.put("reportId", savedReport.getId());
        result.put("analyzedAt", savedReport.getAnalyzedAt());

        return result;
    }
}