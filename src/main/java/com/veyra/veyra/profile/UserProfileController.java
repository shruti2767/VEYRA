package com.veyra.veyra.profile;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profiles")
public class UserProfileController {

    private final UserProfileService userProfileService;

    public UserProfileController(UserProfileService userProfileService) {
        this.userProfileService = userProfileService;
    }

    @PostMapping
    public UserProfile createProfile(
            @RequestBody UserProfile profile,
            @AuthenticationPrincipal UserDetails userDetails) {

        return userProfileService.createProfile(
                profile,
                userDetails.getUsername()
        );
    }

    @GetMapping("/me")
    public UserProfileResponse getMyProfile(
            @AuthenticationPrincipal UserDetails userDetails) {

        return userProfileService.getMyProfile(
                userDetails.getUsername()
        );
    }

    @PutMapping("/me")
    public UserProfile updateMyProfile(
            @RequestBody UserProfile updatedProfile,
            @AuthenticationPrincipal UserDetails userDetails) {

        return userProfileService.updateProfile(
                userDetails.getUsername(),
                updatedProfile
        );
    }

    @DeleteMapping("/me")
    public String deleteMyProfile(
            @AuthenticationPrincipal UserDetails userDetails) {

        userProfileService.deleteProfile(
                userDetails.getUsername()
        );

        return "Profile deleted successfully";
    }
}