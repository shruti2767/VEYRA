
package com.veyra.veyra.resume;

import com.veyra.veyra.entity.User;
import com.veyra.veyra.profile.UserProfile;
import com.veyra.veyra.profile.UserProfileRepository;
import com.veyra.veyra.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserProfileRepository userProfileRepository;
    private final UserRepository userRepository;

    private final Path uploadDirectory =
            Paths.get("uploads", "resumes")
                    .toAbsolutePath()
                    .normalize();

    public ResumeService(
            ResumeRepository resumeRepository,
            UserProfileRepository userProfileRepository,
            UserRepository userRepository) {

        this.resumeRepository = resumeRepository;
        this.userProfileRepository = userProfileRepository;
        this.userRepository = userRepository;
    }

    private UserProfile getUserProfile(String email) {

        String normalizedEmail = email.trim().toLowerCase();

        return userProfileRepository.findByUser_Email(normalizedEmail)
                .orElseGet(() -> {

                    User user = userRepository.findByEmail(normalizedEmail)
                            .orElseThrow(() ->
                                    new RuntimeException("User not found"));

                    UserProfile profile = new UserProfile();
                    profile.setUser(user);

                    return userProfileRepository.save(profile);
                });
    }

    public Resume uploadResume(String email, MultipartFile file)
            throws IOException {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please select a resume file");
        }

        // Ensure profile exists before saving the uploaded file
        UserProfile profile = getUserProfile(email);

        String originalFileName = Path.of(
                file.getOriginalFilename() == null
                        ? "resume"
                        : file.getOriginalFilename()
        ).getFileName().toString();

        String storedFileName =
                UUID.randomUUID() + "_" + originalFileName;

        Files.createDirectories(uploadDirectory);

        Path targetPath =
                uploadDirectory.resolve(storedFileName).normalize();

        if (!targetPath.startsWith(uploadDirectory)) {
            throw new RuntimeException("Invalid file path");
        }

        Files.copy(
                file.getInputStream(),
                targetPath,
                StandardCopyOption.REPLACE_EXISTING
        );

        Resume resume = new Resume();
        resume.setOriginalFileName(originalFileName);
        resume.setStoredFileName(storedFileName);
        resume.setFilePath(targetPath.toString());
        resume.setContentType(file.getContentType());
        resume.setUploadedAt(LocalDateTime.now());
        resume.setUserProfile(profile);

        return resumeRepository.save(resume);
    }

    public List<Resume> getMyResumes(String email) {

        UserProfile profile = getUserProfile(email);

        return resumeRepository.findByUserProfile(profile);
    }

    public Resume getResumeForUser(String email, Long id) {

        UserProfile profile = getUserProfile(email);

        return resumeRepository.findByIdAndUserProfile(id, profile)
                .orElseThrow(() ->
                        new RuntimeException("Resume not found"));
    }

    public void deleteResume(String email, Long id) throws IOException {

        Resume resume = getResumeForUser(email, id);

        Path filePath = Paths.get(resume.getFilePath());
        Files.deleteIfExists(filePath);

        resumeRepository.delete(resume);
    }
}
