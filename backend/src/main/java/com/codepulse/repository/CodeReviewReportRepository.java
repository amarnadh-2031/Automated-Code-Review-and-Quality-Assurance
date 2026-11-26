package com.codepulse.repository;

import com.codepulse.entity.CodeReviewReport;
import com.codepulse.entity.ReviewJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CodeReviewReportRepository extends JpaRepository<CodeReviewReport, Long> {
    Optional<CodeReviewReport> findByReviewJob(ReviewJob reviewJob);
    Optional<CodeReviewReport> findByReviewJobJobId(String jobId);
}
