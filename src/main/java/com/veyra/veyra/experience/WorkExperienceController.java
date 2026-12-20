
package com.veyra.veyra.experience;

import com.veyra.veyra.entity.WorkExperience;
import com.veyra.veyra.service.WorkExperienceService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/experiences")
public class WorkExperienceController {

    private final WorkExperienceService workExperienceService;

    public WorkExperienceController(
            WorkExperienceService workExperienceService) {
        this.workExperienceService = workExperienceService;
    }

    private String getEmail(UserDetails userDetails) {
        if (userDetails == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in to continue."
            );
        }

        return userDetails.getUsername();
    }

    @PostMapping
    public WorkExperience createExperience(
            @RequestBody WorkExperience experience,
            @AuthenticationPrincipal UserDetails userDetails) {

        return workExperienceService.createExperience(
                getEmail(userDetails), experience
        );
    }

    @GetMapping
    public List<WorkExperience> getMyExperiences(
            @AuthenticationPrincipal UserDetails userDetails) {

        return workExperienceService.getMyExperiences(
                getEmail(userDetails)
        );
    }

    @PutMapping("/{id}")
    public WorkExperience updateExperience(
            @PathVariable Long id,
            @RequestBody WorkExperience experience,
            @AuthenticationPrincipal UserDetails userDetails) {

        return workExperienceService.updateExperience(
                getEmail(userDetails), id, experience
        );
    }

    @DeleteMapping("/{id}")
    public String deleteExperience(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        workExperienceService.deleteExperience(
                getEmail(userDetails), id
        );

        return "Work experience deleted successfully.";
    }
}