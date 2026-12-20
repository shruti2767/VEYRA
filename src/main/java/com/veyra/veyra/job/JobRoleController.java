
package com.veyra.veyra.job;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/job-roles")
public class JobRoleController {

    private final JobRoleRepository jobRoleRepository;

    public JobRoleController(JobRoleRepository jobRoleRepository) {
        this.jobRoleRepository = jobRoleRepository;
    }

    @PostMapping
    public JobRole createJobRole(@RequestBody JobRole jobRole) {
        return jobRoleRepository.save(jobRole);
    }

    @GetMapping
    public List<JobRole> getAllJobRoles() {
        return jobRoleRepository.findAll();
    }

    @GetMapping("/{id}")
    public JobRole getJobRoleById(@PathVariable Long id) {
        return jobRoleRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Job role not found"));
    }

    @DeleteMapping("/{id}")
    public String deleteJobRole(@PathVariable Long id) {
        if (!jobRoleRepository.existsById(id)) {
            throw new RuntimeException("Job role not found");
        }

        jobRoleRepository.deleteById(id);
        return "Job role deleted successfully";
    }

    @PutMapping("/{id}")
    public JobRole updateJobRole(
            @PathVariable Long id,
            @RequestBody JobRole updatedJobRole) {

        JobRole existingRole = jobRoleRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Job role not found"));

        existingRole.setTitle(updatedJobRole.getTitle());
        existingRole.setRequiredSkills(
                updatedJobRole.getRequiredSkills());

        return jobRoleRepository.save(existingRole);
    }
}