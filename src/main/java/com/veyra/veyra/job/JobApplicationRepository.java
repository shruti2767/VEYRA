
package com.veyra.veyra.job;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.*;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobApplicationRepository
        extends JpaRepository<JobApplication, Long> {
    @Query("SELECT a.status, COUNT(a) FROM JobApplication a " +
            "WHERE a.userEmail = :email GROUP BY a.status")
    List<Object[]> countApplicationsByStatus(@Param("email") String email);
    long countByUserEmail(String userEmail);
    List<JobApplication> findByUserEmail(String userEmail);
}