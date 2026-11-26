package com.codepulse.repository;

import com.codepulse.entity.ReviewJob;
import com.codepulse.entity.User;
import com.codepulse.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewJobRepository extends JpaRepository<ReviewJob, Long> {
    List<ReviewJob> findByDeveloperOrderByCreatedAtDesc(User developer);
    List<ReviewJob> findAllByOrderByCreatedAtDesc();
    Optional<ReviewJob> findByJobId(String jobId);
    Optional<ReviewJob> findByProject(Project project);
    List<ReviewJob> findByStatusIn(List<ReviewJob.JobStatus> statuses);

    @Query("SELECT COUNT(j) FROM ReviewJob j WHERE j.status IN :statuses AND j.createdAt < :createdAt")
    long countJobsBefore(@Param("statuses") List<ReviewJob.JobStatus> statuses, @Param("createdAt") LocalDateTime createdAt);
}
