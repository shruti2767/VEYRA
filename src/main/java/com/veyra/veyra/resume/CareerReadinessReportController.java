
package com.veyra.veyra.resume;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class CareerReadinessReportController {

    private final CareerReadinessReportService reportService;

    public CareerReadinessReportController(
            CareerReadinessReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping
    public CareerReadinessReport saveReport(
            @RequestBody CareerReadinessReport report,
            @AuthenticationPrincipal UserDetails userDetails) {

        report.setUserEmail(userDetails.getUsername());
        return reportService.saveReport(report);
    }

    @GetMapping("/my")
    public List<CareerReadinessReport> getMyReports(
            @AuthenticationPrincipal UserDetails userDetails) {

        return reportService.getReportsByUser(userDetails.getUsername());
    }

    @GetMapping("/{id}")
    public CareerReadinessReport getReport(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        return reportService.getReportById(
                id, userDetails.getUsername());
    }

    @DeleteMapping("/{id}")
    public String deleteReport(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        reportService.deleteReport(id, userDetails.getUsername());

        return "Career readiness report deleted successfully";
    }
}
