package com.codepulse.repository;

import com.codepulse.entity.Analysis;
import com.codepulse.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AnalysisRepository extends JpaRepository<Analysis, Long> {
    Optional<Analysis> findByProject(Project project);
    Optional<Analysis> findByProjectId(Long projectId);

    @Query("SELECT AVG(a.overallScore) FROM Analysis a")
    Double findAverageOverallScore();
}
