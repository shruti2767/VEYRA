
package com.veyra.veyra.skill;

import com.veyra.veyra.entity.Skill;
import com.veyra.veyra.entity.User;
import com.veyra.veyra.repository.SkillRepository;
import com.veyra.veyra.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service("skillPackageSkillService")
public class SkillService {

    private final SkillRepository skillRepository;
    private final UserRepository userRepository;

    public SkillService(
            SkillRepository skillRepository,
            UserRepository userRepository) {

        this.skillRepository = skillRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found."
                        ));
    }

    private void validateSkill(Skill skill) {

        if (skill.getSkillName() == null
                || skill.getSkillName().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please enter the skill name."
            );
        }

        if (skill.getCategory() == null
                || skill.getCategory().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a skill category."
            );
        }

        if (skill.getProficiency() == null
                || skill.getProficiency().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select your proficiency level."
            );
        }

        skill.setSkillName(skill.getSkillName().trim());
        skill.setCategory(skill.getCategory().trim());
        skill.setProficiency(skill.getProficiency().trim());
    }

    @Transactional
    public Skill createSkill(String email, Skill skill) {

        validateSkill(skill);

        User user = getUser(email);

        if (skillRepository.existsBySkillNameIgnoreCaseAndUser(
                skill.getSkillName(), user)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This skill has already been added."
            );
        }

        skill.setId(null);
        skill.setUser(user);

        return skillRepository.save(skill);
    }

    @Transactional(readOnly = true)
    public List<Skill> getMySkills(String email) {

        User user = getUser(email);

        return skillRepository.findByUser(user);
    }

    @Transactional
    public Skill updateSkill(
            String email,
            Long id,
            Skill updatedSkill) {

        validateSkill(updatedSkill);

        User user = getUser(email);

        Skill existingSkill = skillRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Skill not found."
                        ));

        if (!existingSkill.getUser().getId().equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot update this skill."
            );
        }

        if (!existingSkill.getSkillName().equalsIgnoreCase(
                updatedSkill.getSkillName())
                && skillRepository.existsBySkillNameIgnoreCaseAndUser(
                updatedSkill.getSkillName(), user)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This skill has already been added."
            );
        }

        existingSkill.setSkillName(updatedSkill.getSkillName());
        existingSkill.setCategory(updatedSkill.getCategory());
        existingSkill.setProficiency(updatedSkill.getProficiency());

        return skillRepository.save(existingSkill);
    }

    @Transactional
    public void deleteSkill(String email, Long id) {

        User user = getUser(email);

        Skill existingSkill = skillRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Skill not found."
                        ));

        if (!existingSkill.getUser().getId().equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot delete this skill."
            );
        }

        skillRepository.delete(existingSkill);
    }
}
