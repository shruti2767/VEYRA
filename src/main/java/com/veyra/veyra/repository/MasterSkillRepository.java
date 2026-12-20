
package com.veyra.veyra.repository;

import com.veyra.veyra.entity.MasterSkill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface MasterSkillRepository extends JpaRepository<MasterSkill, Long> {

    Optional<MasterSkill> findBySkillNameIgnoreCase(String skillName);

    boolean existsBySkillNameIgnoreCase(String skillName);

    List<MasterSkill> findByActiveTrue();
}
