
package com.veyra.veyra.repository;

import com.veyra.veyra.entity.WorkExperience;
import com.veyra.veyra.profile.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkExperienceRepository
        extends JpaRepository<WorkExperience, Long> {

    List<WorkExperience> findByUserProfile(UserProfile userProfile);

    Optional<WorkExperience> findByIdAndUserProfile(
            Long id,
            UserProfile userProfile
    );
}