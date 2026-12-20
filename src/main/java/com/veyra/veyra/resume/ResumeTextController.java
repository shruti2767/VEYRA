
package com.veyra.veyra.resume;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;

@RestController
@RequestMapping("/api/resumes")
public class ResumeTextController {

    private final ResumeRepository resumeRepository;
    private final ResumeTextExtractionService extractionService;

    public ResumeTextController(
            ResumeRepository resumeRepository,
            ResumeTextExtractionService extractionService) {
        this.resumeRepository = resumeRepository;
        this.extractionService = extractionService;
    }

    @GetMapping("/{id}/text")
    public String extractResumeText(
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

        return extractionService.extractText(resume.getFilePath());
    }
}