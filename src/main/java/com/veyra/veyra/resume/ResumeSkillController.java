
package com.veyra.veyra.resume;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/resumes")
public class ResumeSkillController {

    private final ResumeRepository resumeRepository;
    private final ResumeTextExtractionService textExtractionService;
    private final ResumeSkillExtractionService skillExtractionService;

    public ResumeSkillController(
            ResumeRepository resumeRepository,
            ResumeTextExtractionService textExtractionService,
            ResumeSkillExtractionService skillExtractionService) {
        this.resumeRepository = resumeRepository;
        this.textExtractionService = textExtractionService;
        this.skillExtractionService = skillExtractionService;
    }

    @GetMapping("/{id}/skills")
    public List<String> extractSkills(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails)
            throws IOException {

        Resume resume = resumeRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Resume not found"));

        if (!resume.getUserProfile().getUser().getEmail()
                .equals(userDetails.getUsername())) {
            throw new RuntimeException(
                    "You are not authorized to access this resume");
        }

        String resumeText =
                textExtractionService.extractText(resume.getFilePath());

        return skillExtractionService.extractSkills(resumeText);
    }
}