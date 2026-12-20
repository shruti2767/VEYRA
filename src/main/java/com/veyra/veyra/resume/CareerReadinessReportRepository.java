
package com.veyra.veyra.resume;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CareerReadinessReportRepository

        extends JpaRepository<CareerReadinessReport, Long> {

    List<CareerReadinessReport> findByUserEmailOrderByAnalyzedAtDesc(
            String userEmail);
    long countByUserEmail(String userEmail);
}