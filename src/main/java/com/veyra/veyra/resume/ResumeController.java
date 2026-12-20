
package com.veyra.veyra.resume;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeService resumeService;
    private final ATSResumeAnalysisService atsResumeAnalysisService;
    private final ResumeSkillDetectionService resumeSkillDetectionService;

    public ResumeController(
            ResumeService resumeService,
            ATSResumeAnalysisService atsResumeAnalysisService,
            ResumeSkillDetectionService resumeSkillDetectionService) {

        this.resumeService = resumeService;
        this.atsResumeAnalysisService = atsResumeAnalysisService;
        this.resumeSkillDetectionService = resumeSkillDetectionService;
    }

    @PostMapping("/upload")
    public Resume uploadResume(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails userDetails)
            throws IOException {

        return resumeService.uploadResume(
                userDetails.getUsername(), file);
    }

    @GetMapping
    public List<Resume> getMyResumes(
            @AuthenticationPrincipal UserDetails userDetails) {

        return resumeService.getMyResumes(
                userDetails.getUsername());
    }

    @DeleteMapping("/{id}")
    public String deleteResume(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails)
            throws IOException {

        resumeService.deleteResume(
                userDetails.getUsername(), id);

        return "Resume deleted successfully";
    }

    @GetMapping("/{id}/analyze")
    public Map<String, Object> analyzeResume(
            @PathVariable Long id,
            @RequestParam String jobRole,
            @AuthenticationPrincipal UserDetails userDetails)
            throws IOException {

        return atsResumeAnalysisService.analyzeResume(
                userDetails.getUsername(), id, jobRole);
    }

    @GetMapping("/{id}/detected-skills")
    public Map<String, Object> detectResumeSkills(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails)
            throws IOException {

        return resumeSkillDetectionService.detectSkills(
                userDetails.getUsername(), id);
    }
}
