
package com.veyra.veyra.controller;

import com.veyra.veyra.entity.Skill;
import com.veyra.veyra.service.SkillService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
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
    public Skill createSkill(
            @RequestBody Skill skill,
            @AuthenticationPrincipal UserDetails userDetails) {

        return skillService.createSkill(
                getEmail(userDetails),
                skill
        );
    }

    @GetMapping
    public List<Skill> getMySkills(
            @AuthenticationPrincipal UserDetails userDetails) {

        return skillService.getMySkills(
                getEmail(userDetails)
        );
    }

    @PutMapping("/{id}")
    public Skill updateSkill(
            @PathVariable Long id,
            @RequestBody Skill skill,
            @AuthenticationPrincipal UserDetails userDetails) {

        return skillService.updateSkill(
                getEmail(userDetails),
                id,
                skill
        );
    }

    @DeleteMapping("/{id}")
    public String deleteSkill(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        skillService.deleteSkill(
                getEmail(userDetails),
                id
        );

        return "Skill deleted successfully.";
    }

    // ==========================================
    // SKILL GAP ANALYSIS API
    // ==========================================

    @GetMapping("/gap-analysis")
    public Map<String, Object> analyzeSkillGap(
            @RequestParam String jobRole,
            @AuthenticationPrincipal UserDetails userDetails) {

        return skillService.analyzeSkillGap(
                getEmail(userDetails),
                jobRole
        );
    }
    @GetMapping("/job-roles")
    public List<String> getAvailableJobRoles(
            @AuthenticationPrincipal UserDetails userDetails) {

        getEmail(userDetails);

        return skillService.getAvailableJobRoles();
    }
}
