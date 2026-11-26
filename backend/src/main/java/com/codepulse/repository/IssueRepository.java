package com.codepulse.repository;

import com.codepulse.entity.Analysis;
import com.codepulse.entity.Issue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findByAnalysis(Analysis analysis);
    List<Issue> findByAnalysisId(Long analysisId);
    List<Issue> findByAssignedToId(Long userId);
    List<Issue> findByStatus(Issue.Status status);
    List<Issue> findByRuleCategory(String ruleCategory);

    @Query("SELECT COUNT(i) FROM Issue i WHERE i.analysis.project.user.id = :userId AND i.severity = :severity")
    long countByUserIdAndSeverity(@Param("userId") Long userId, @Param("severity") Issue.Severity severity);

    @Query("SELECT COUNT(i) FROM Issue i WHERE i.severity = :severity")
    long countBySeverity(@Param("severity") Issue.Severity severity);

    @Query("SELECT COUNT(i) FROM Issue i WHERE i.status = :status")
    long countByStatus(@Param("status") Issue.Status status);

    @Query("SELECT COUNT(i) FROM Issue i WHERE i.analysis.project.user.id = :userId AND i.status = :status")
    long countByUserIdAndStatus(@Param("userId") Long userId, @Param("status") Issue.Status status);
}
