
package com.veyra.veyra.controller;

import com.veyra.veyra.entity.RoadmapProgress;
import com.veyra.veyra.repository.RoadmapProgressRepository;
import com.veyra.veyra.service.SkillService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/roadmap/progress")
public class RoadmapProgressController {

    private final RoadmapProgressRepository repository;
    private final SkillService skillService;

    public RoadmapProgressController(
            RoadmapProgressRepository repository,
            SkillService skillService
    ) {
        this.repository = repository;
        this.skillService = skillService;
    }

    // GET SAVED ROADMAP PROGRESS
    @GetMapping
    public ResponseEntity<?> getProgress(
            @RequestParam String jobRole,
            @AuthenticationPrincipal UserDetails user
    ) {

        if (user == null) {
            return ResponseEntity.status(401).body(
                    Map.of("message", "User is not authenticated.")
            );
        }

        List<RoadmapProgress> progress =
                repository.findByUserEmailAndJobRole(
                        user.getUsername(),
                        jobRole
                );

        return ResponseEntity.ok(progress);
    }

    // SAVE OR UPDATE ROADMAP PROGRESS
    @PutMapping
    public ResponseEntity<?> updateProgress(
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal UserDetails user
    ) {

        if (user == null) {
            return ResponseEntity.status(401).body(
                    Map.of("message", "User is not authenticated.")
            );
        }

        String jobRole = request.get("jobRole");
        String skill = request.get("skill");
        String status = request.get("status");

        if (jobRole == null || jobRole.isBlank()
                || skill == null || skill.isBlank()
                || status == null
                || (!status.equals("COMPLETED")
                && !status.equals("NOT_STARTED"))) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Invalid roadmap progress data.")
            );
        }

        RoadmapProgress progress =
                repository.findByUserEmailAndJobRoleAndSkill(
                        user.getUsername(),
                        jobRole,
                        skill
                ).orElseGet(RoadmapProgress::new);

        progress.setUserEmail(user.getUsername());
        progress.setJobRole(jobRole);
        progress.setSkill(skill);
        progress.setStatus(status);

        RoadmapProgress saved = repository.save(progress);

        // Add completed roadmap skills to the user's My Skills.
        // Existing skills are not duplicated or overwritten.
        if ("COMPLETED".equals(status)) {
            skillService.addCompletedRoadmapSkill(
                    user.getUsername(),
                    skill
            );
        }

        return ResponseEntity.ok(saved);
    }
}
