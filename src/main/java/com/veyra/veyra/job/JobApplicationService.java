package com.veyra.veyra.job;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class JobApplicationService {

    private final JobApplicationRepository repository;

    public JobApplicationService(JobApplicationRepository repository) {
        this.repository = repository;
    }

    public JobApplication create(JobApplication application, String userEmail) {

        application.setUserEmail(userEmail);

        if (application.getAppliedDate() == null) {
            application.setAppliedDate(LocalDate.now());
        }

        if (application.getStatus() == null || application.getStatus().isBlank()) {
            application.setStatus("Applied");
        }

        return repository.save(application);
    }

    public List<JobApplication> getAll(String userEmail) {
        return repository.findByUserEmail(userEmail);
    }

    public JobApplication getById(Long id, String userEmail) {
        return getOwnedApplication(id, userEmail);
    }

    public JobApplication update(
            Long id, JobApplication updated, String userEmail) {

        JobApplication existing = getOwnedApplication(id, userEmail);

        existing.setCompanyName(updated.getCompanyName());
        existing.setJobTitle(updated.getJobTitle());
        existing.setJobUrl(updated.getJobUrl());
        existing.setStatus(updated.getStatus());
        existing.setAppliedDate(updated.getAppliedDate());
        existing.setNotes(updated.getNotes());

        return repository.save(existing);
    }

    public void delete(Long id, String userEmail) {
        repository.delete(getOwnedApplication(id, userEmail));
    }

    private JobApplication getOwnedApplication(Long id, String userEmail) {

        JobApplication application = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Application not found"));

        if (!userEmail.equals(application.getUserEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Application not found");
        }

        return application;
    }
}