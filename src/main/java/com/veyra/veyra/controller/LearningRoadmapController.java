
package com.veyra.veyra.controller;

import com.veyra.veyra.service.LearningRoadmapService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/roadmap")
public class LearningRoadmapController {

    private final LearningRoadmapService roadmapService;

    public LearningRoadmapController(
            LearningRoadmapService roadmapService) {
        this.roadmapService = roadmapService;
    }

    @GetMapping
    public Map<String, Object> getRoadmap(
            @RequestParam String jobRole,
            @AuthenticationPrincipal UserDetails userDetails) {

        if (userDetails == null) {
            throw new RuntimeException("User is not authenticated");
        }

        return roadmapService.generateRoadmap(
                userDetails.getUsername(), jobRole);
    }
}
