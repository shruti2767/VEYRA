
package com.veyra.veyra.dashboard;

import com.veyra.veyra.job.JobApplicationRepository;
import com.veyra.veyra.resume.CareerReadinessReportRepository;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final JobApplicationRepository applicationRepository;
    private final CareerReadinessReportRepository reportRepository;

    public DashboardService(
            JobApplicationRepository applicationRepository,
            CareerReadinessReportRepository reportRepository) {
        this.applicationRepository = applicationRepository;
        this.reportRepository = reportRepository;
    }

    public Map<String, Object> getDashboardStats(String userEmail) {

        long applications =
                applicationRepository.countByUserEmail(userEmail);

        long reports =
                reportRepository.countByUserEmail(userEmail);

        List<Object[]> statusResults =
                applicationRepository.countApplicationsByStatus(userEmail);

        Map<String, Long> statusCounts = new HashMap<>();

        for (Object[] result : statusResults) {
            String status = result[0] == null
                    ? "Unspecified"
                    : result[0].toString();

            Long count = ((Number) result[1]).longValue();
            statusCounts.put(status, count);
        }

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("totalApplications", applications);
        dashboard.put("totalReadinessReports", reports);
        dashboard.put("applicationStatusCounts", statusCounts);

        return dashboard;
    }
}