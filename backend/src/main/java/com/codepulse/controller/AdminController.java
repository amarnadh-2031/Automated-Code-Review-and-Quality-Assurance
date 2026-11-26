package com.codepulse.controller;

import com.codepulse.dto.DashboardStatsDto;
import com.codepulse.dto.UserDto;
import com.codepulse.entity.AuditLog;
import com.codepulse.entity.User;
import com.codepulse.repository.AuditLogRepository;
import com.codepulse.service.UserService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyRole('ADMIN', 'PROJECT_MANAGER')")
public class AdminController {

    @Autowired
    private UserService userService;

    @Autowired
    private AnalysisController analysisController;

    @Autowired
    private com.codepulse.service.AnalysisQueueManager analysisQueueManager;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @GetMapping("/workers")
    public ResponseEntity<List<Map<String, Object>>> getWorkerStatus() {
        return ResponseEntity.ok(analysisQueueManager.getWorkerStatus());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/statistics")
    public ResponseEntity<DashboardStatsDto> getSystemStatistics(@AuthenticationPrincipal User user) {
        return analysisController.getDashboardStats(user);
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<List<Map<String, Object>>> getAuditLogs() {
        List<Map<String, Object>> logs = auditLogRepository.findAllByOrderByTimestampDesc().stream()
                .map(entry -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("id", entry.getId());
                    item.put("action", entry.getAction());
                    item.put("details", entry.getDetails());
                    item.put("ipAddress", entry.getIpAddress());
                    item.put("timestamp", entry.getTimestamp());
                    if (entry.getUser() != null) {
                        Map<String, Object> userInfo = new HashMap<>();
                        userInfo.put("id", entry.getUser().getId());
                        userInfo.put("name", entry.getUser().getName());
                        userInfo.put("email", entry.getUser().getEmail());
                        userInfo.put("role", entry.getUser().getRole());
                        item.put("user", userInfo);
                    } else {
                        item.put("user", null);
                    }
                    return item;
                })
                .collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/system-health")
    public ResponseEntity<Map<String, Object>> getSystemHealth() {
        Runtime runtime = Runtime.getRuntime();
        long maxMemory = runtime.maxMemory() / (1024 * 1024);
        long totalMemory = runtime.totalMemory() / (1024 * 1024);
        long freeMemory = runtime.freeMemory() / (1024 * 1024);
        long usedMemory = totalMemory - freeMemory;

        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("jvmVersion", System.getProperty("java.version"));
        health.put("osName", System.getProperty("os.name"));
        health.put("availableProcessors", runtime.availableProcessors());
        health.put("usedMemoryMB", usedMemory);
        health.put("freeMemoryMB", freeMemory);
        health.put("maxMemoryMB", maxMemory);
        health.put("databaseStatus", "ONLINE");
        health.put("analysisEngineStatus", "READY");

        return ResponseEntity.ok(health);
    }
}
