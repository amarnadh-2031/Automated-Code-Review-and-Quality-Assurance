package com.codepulse.repository;

import com.codepulse.entity.Project;
import com.codepulse.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    Optional<Report> findByProject(Project project);
    Optional<Report> findByProjectId(Long projectId);
}
