
package com.veyra.veyra.resume;

import com.veyra.veyra.entity.MasterSkill;
import com.veyra.veyra.repository.MasterSkillRepository;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class ResumeSkillDetectionService {

    private final ResumeService resumeService;
    private final ResumeTextExtractionService textExtractionService;
    private final MasterSkillRepository masterSkillRepository;

    public ResumeSkillDetectionService(
            ResumeService resumeService,
            ResumeTextExtractionService textExtractionService,
            MasterSkillRepository masterSkillRepository) {

        this.resumeService = resumeService;
        this.textExtractionService = textExtractionService;
        this.masterSkillRepository = masterSkillRepository;
    }

    public Map<String, Object> detectSkills(String email, Long resumeId)
            throws IOException {

        // Verify that this resume belongs to the logged-in user.
        Resume resume = resumeService.getResumeForUser(email, resumeId);

        // Extract text from the stored PDF.
        String resumeText =
                textExtractionService.extractText(resume.getFilePath());

        if (resumeText.isBlank()) {
            throw new RuntimeException(
                    "No readable text found in this PDF. "
                            + "It may be a scanned document."
            );
        }

        List<MasterSkill> masterSkills =
                masterSkillRepository.findByActiveTrue();

        List<String> detectedSkills = new ArrayList<>();

        String searchableText = resumeText.toLowerCase();

        // Match resume text against active database catalogue skills.
        for (MasterSkill skill : masterSkills) {

            String skillName = skill.getSkillName();

            if (skillName == null || skillName.isBlank()) {
                continue;
            }

            String regex = "(?<![a-z0-9])"
                    + Pattern.quote(skillName.toLowerCase())
                    + "(?![a-z0-9])";

            if (Pattern.compile(regex).matcher(searchableText).find()) {
                detectedSkills.add(skillName);
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("resumeId", resume.getId());
        result.put("fileName", resume.getOriginalFileName());
        result.put("detectedSkills", detectedSkills);
        result.put("totalDetectedSkills", detectedSkills.size());
        result.put("message",
                "Detected skills are extracted from your resume "
                        + "using VEYRA's active skill catalogue. "
                        + "Review them before adding them to your profile.");

        return result;
    }
}
