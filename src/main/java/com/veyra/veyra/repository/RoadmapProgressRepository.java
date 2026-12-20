
package com.veyra.veyra.repository;

import com.veyra.veyra.entity.RoadmapProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoadmapProgressRepository
        extends JpaRepository<RoadmapProgress, Long> {

    List<RoadmapProgress> findByUserEmailAndJobRole(
            String userEmail,
            String jobRole
    );

    Optional<RoadmapProgress> findByUserEmailAndJobRoleAndSkill(
            String userEmail,
            String jobRole,
            String skill
    );
}
