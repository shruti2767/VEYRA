package com.veyra.veyra.service;

import com.veyra.veyra.entity.User;
import com.veyra.veyra.entity.WorkExperience;
import com.veyra.veyra.profile.UserProfile;
import com.veyra.veyra.profile.UserProfileRepository;
import com.veyra.veyra.repository.UserRepository;
import com.veyra.veyra.repository.WorkExperienceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;

@Service
public class WorkExperienceService {

    private final WorkExperienceRepository workExperienceRepository;
    private final UserProfileRepository userProfileRepository;
    private final UserRepository userRepository;

    public WorkExperienceService(
            WorkExperienceRepository workExperienceRepository,
            UserProfileRepository userProfileRepository,
            UserRepository userRepository) {

        this.workExperienceRepository = workExperienceRepository;
        this.userProfileRepository = userProfileRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    private UserProfile getOrCreateUserProfile(String email) {

        return userProfileRepository.findByUser_Email(email)
                .orElseGet(() -> {

                    User user = userRepository.findByEmail(email)
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "User not found."
                            ));

                    UserProfile profile = new UserProfile();

                    profile.setUser(user);

                    return userProfileRepository.save(profile);
                });
    }

    private void validateExperience(WorkExperience experience) {

        if (experience.getJobTitle() == null
                || experience.getJobTitle().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter your job title."
            );
        }

        if (experience.getCompanyName() == null
                || experience.getCompanyName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter the company name."
            );
        }

        if (experience.getStartDate() == null
                || experience.getStartDate().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a start date."
            );
        }

        LocalDate startDate;
        LocalDate endDate = null;

        try {

            startDate = LocalDate.parse(
                    experience.getStartDate()
            );

        } catch (DateTimeParseException exception) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a valid start date."
            );
        }

        if (!experience.isCurrentlyWorking()) {

            if (experience.getEndDate() == null
                    || experience.getEndDate().isBlank()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Please select an end date."
                );
            }

            try {

                endDate = LocalDate.parse(
                        experience.getEndDate()
                );

            } catch (DateTimeParseException exception) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Please enter a valid end date."
                );
            }

            if (endDate.isBefore(startDate)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "End date cannot be earlier than the start date."
                );
            }
        }

        if (experience.isCurrentlyWorking()) {
            experience.setEndDate(null);
        }

        experience.setJobTitle(
                experience.getJobTitle().trim()
        );

        experience.setCompanyName(
                experience.getCompanyName().trim()
        );

        if (experience.getEmploymentType() != null) {
            experience.setEmploymentType(
                    experience.getEmploymentType().trim()
            );
        }

        if (experience.getLocation() != null) {
            experience.setLocation(
                    experience.getLocation().trim()
            );
        }

        if (experience.getDescription() != null) {
            experience.setDescription(
                    experience.getDescription().trim()
            );
        }
    }

    @Transactional
    public WorkExperience createExperience(
            String email,
            WorkExperience experience) {

        validateExperience(experience);

        UserProfile profile =
                getOrCreateUserProfile(email);

        experience.setUserProfile(profile);

        return workExperienceRepository.save(experience);
    }

    @Transactional(readOnly = true)
    public List<WorkExperience> getMyExperiences(
            String email) {

        UserProfile profile =
                userProfileRepository.findByUser_Email(email)
                        .orElse(null);

        if (profile == null) {
            return List.of();
        }

        return workExperienceRepository.findByUserProfile(profile);
    }

    @Transactional
    public WorkExperience updateExperience(
            String email,
            Long id,
            WorkExperience updatedExperience) {

        validateExperience(updatedExperience);

        UserProfile profile =
                getOrCreateUserProfile(email);

        WorkExperience existing =
                workExperienceRepository
                        .findByIdAndUserProfile(id, profile)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Work experience not found."
                        ));

        existing.setJobTitle(
                updatedExperience.getJobTitle()
        );

        existing.setCompanyName(
                updatedExperience.getCompanyName()
        );

        existing.setEmploymentType(
                updatedExperience.getEmploymentType()
        );

        existing.setLocation(
                updatedExperience.getLocation()
        );

        existing.setStartDate(
                updatedExperience.getStartDate()
        );

        existing.setEndDate(
                updatedExperience.getEndDate()
        );

        existing.setDescription(
                updatedExperience.getDescription()
        );

        existing.setCurrentlyWorking(
                updatedExperience.isCurrentlyWorking()
        );

        return workExperienceRepository.save(existing);
    }

    @Transactional
    public void deleteExperience(
            String email,
            Long id) {

        UserProfile profile =
                userProfileRepository.findByUser_Email(email)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Work experience not found."
                        ));

        WorkExperience existing =
                workExperienceRepository
                        .findByIdAndUserProfile(id, profile)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Work experience not found."
                        ));

        workExperienceRepository.delete(existing);
    }
}