package com.veyra.veyra.profile;

import com.veyra.veyra.entity.User;
import com.veyra.veyra.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserProfileService {

    private final UserProfileRepository userProfileRepository;
    private final UserRepository userRepository;

    public UserProfileService(
            UserProfileRepository userProfileRepository,
            UserRepository userRepository) {

        this.userProfileRepository = userProfileRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public UserProfile createProfile(UserProfile profile, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        if (userProfileRepository.existsByUser_Email(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Profile already exists for this user"
            );
        }

        profile.setId(null);
        profile.setUser(user);

        return userProfileRepository.save(profile);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getMyProfile(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        UserProfile profile = userProfileRepository.findByUser_Email(email)
                .orElse(null);

        UserProfileResponse response = new UserProfileResponse();

        // User information
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());

        // Profile information
        if (profile != null) {
            response.setEducation(profile.getEducation());
            response.setDegree(profile.getDegree());
            response.setGraduationYear(profile.getGraduationYear());
            response.setCareerInterest(profile.getCareerInterest());
            response.setExperienceLevel(profile.getExperienceLevel());
        }

        return response;
    }

    @Transactional
    public UserProfile updateProfile(
            String email,
            UserProfile updatedProfile) {

        UserProfile existingProfile =
                userProfileRepository.findByUser_Email(email)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Profile not found"
                        ));

        existingProfile.setEducation(
                updatedProfile.getEducation()
        );

        existingProfile.setDegree(
                updatedProfile.getDegree()
        );

        existingProfile.setGraduationYear(
                updatedProfile.getGraduationYear()
        );

        existingProfile.setCareerInterest(
                updatedProfile.getCareerInterest()
        );

        existingProfile.setExperienceLevel(
                updatedProfile.getExperienceLevel()
        );

        return userProfileRepository.save(existingProfile);
    }

    @Transactional
    public void deleteProfile(String email) {

        UserProfile profile =
                userProfileRepository.findByUser_Email(email)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Profile not found"
                        ));

        userProfileRepository.delete(profile);
    }
}