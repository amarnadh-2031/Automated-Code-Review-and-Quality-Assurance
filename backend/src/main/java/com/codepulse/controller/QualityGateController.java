package com.codepulse.controller;

import com.codepulse.dto.QualityGateDto;
import com.codepulse.entity.QualityGateConfig;
import com.codepulse.repository.QualityGateConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/quality-gates")
public class QualityGateController {

    @Autowired
    private QualityGateConfigRepository qualityGateConfigRepository;

    @GetMapping
    public ResponseEntity<List<QualityGateDto>> getAllQualityGates() {
        List<QualityGateConfig> list = qualityGateConfigRepository.findAll();
        return ResponseEntity.ok(list.stream().map(QualityGateDto::new).collect(Collectors.toList()));
    }

    @PostMapping
    public ResponseEntity<QualityGateDto> saveQualityGate(@RequestBody QualityGateDto dto) {
        QualityGateConfig config = (dto.getId() != null) ? 
                qualityGateConfigRepository.findById(dto.getId()).orElse(new QualityGateConfig()) : 
                new QualityGateConfig();

        config.setName(dto.getName());
        config.setDescription(dto.getDescription());
        config.setMaxCriticalIssues(dto.getMaxCriticalIssues() != null ? dto.getMaxCriticalIssues() : 0);
        config.setMaxHighIssues(dto.getMaxHighIssues() != null ? dto.getMaxHighIssues() : 2);
        config.setMinOverallScore(dto.getMinOverallScore() != null ? dto.getMinOverallScore() : 75);
        config.setMinSecurityScore(dto.getMinSecurityScore() != null ? dto.getMinSecurityScore() : 80);
        config.setMinMaintainabilityScore(dto.getMinMaintainabilityScore() != null ? dto.getMinMaintainabilityScore() : 75);
        config.setMaxTechDebtHours(dto.getMaxTechDebtHours() != null ? dto.getMaxTechDebtHours() : 8);
        if (dto.getIsDefault() != null && dto.getIsDefault()) {
            // Unset other defaults
            qualityGateConfigRepository.findAll().forEach(g -> {
                g.setIsDefault(false);
                qualityGateConfigRepository.save(g);
            });
            config.setIsDefault(true);
        }

        QualityGateConfig saved = qualityGateConfigRepository.save(config);
        return ResponseEntity.ok(new QualityGateDto(saved));
    }

    @PutMapping("/{id}/default")
    public ResponseEntity<Void> setDefaultQualityGate(@PathVariable Long id) {
        Optional<QualityGateConfig> opt = qualityGateConfigRepository.findById(id);
        if (opt.isPresent()) {
            qualityGateConfigRepository.findAll().forEach(g -> {
                g.setIsDefault(false);
                qualityGateConfigRepository.save(g);
            });
            QualityGateConfig g = opt.get();
            g.setIsDefault(true);
            qualityGateConfigRepository.save(g);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
