package com.codepulse.repository;

import com.codepulse.entity.EmailDelivery;
import com.codepulse.entity.ReviewJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmailDeliveryRepository extends JpaRepository<EmailDelivery, Long> {
    Optional<EmailDelivery> findByReviewJob(ReviewJob reviewJob);
    Optional<EmailDelivery> findByReviewJobJobId(String jobId);
}
