package com.veyra.veyra.job;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class JobApplicationController {

    private final JobApplicationService service;

    public JobApplicationController(JobApplicationService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobApplication create(
            @RequestBody JobApplication application,
            @AuthenticationPrincipal UserDetails user) {

        return service.create(application, user.getUsername());
    }

    @GetMapping
    public List<JobApplication> getMyApplications(
            @AuthenticationPrincipal UserDetails user) {

        return service.getAll(user.getUsername());
    }

    @GetMapping("/{id}")
    public JobApplication getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {

        return service.getById(id, user.getUsername());
    }

    @PutMapping("/{id}")
    public JobApplication update(
            @PathVariable Long id,
            @RequestBody JobApplication updated,
            @AuthenticationPrincipal UserDetails user) {

        return service.update(id, updated, user.getUsername());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {

        service.delete(id, user.getUsername());
    }
}