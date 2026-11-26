package com.codepulse.repository;

import com.codepulse.entity.QualityGateConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface QualityGateConfigRepository extends JpaRepository<QualityGateConfig, Long> {
    Optional<QualityGateConfig> findByIsDefaultTrue();
    Optional<QualityGateConfig> findByName(String name);
}
