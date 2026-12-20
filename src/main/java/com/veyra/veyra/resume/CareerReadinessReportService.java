
package com.veyra.veyra.resume;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CareerReadinessReportService {

    private final CareerReadinessReportRepository reportRepository;

    public CareerReadinessReportService(
            CareerReadinessReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    public CareerReadinessReport saveReport(
            CareerReadinessReport report) {
        return reportRepository.save(report);
    }

    public List<CareerReadinessReport> getReportsByUser(
            String userEmail) {
        return reportRepository
                .findByUserEmailOrderByAnalyzedAtDesc(userEmail);
    }

    public CareerReadinessReport getReportById(
            Long id, String userEmail) {

        CareerReadinessReport report = reportRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Report not found"));

        if (!report.getUserEmail().equals(userEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to access this report");
        }

        return report;
    }

    public void deleteReport(Long id, String userEmail) {
        CareerReadinessReport report = getReportById(id, userEmail);
        reportRepository.delete(report);
    }
}
