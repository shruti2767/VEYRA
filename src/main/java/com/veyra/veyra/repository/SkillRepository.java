package com.veyra.veyra.repository;

import com.veyra.veyra.entity.Skill;
import com.veyra.veyra.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SkillRepository extends JpaRepository<Skill, Long> {

    List<Skill> findByUser(User user);

    boolean existsBySkillNameIgnoreCaseAndUser(
            String skillName,
            User user
    );
}