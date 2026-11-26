package com.codepulse.service;

import com.codepulse.entity.AuditLog;
import com.codepulse.entity.User;
import com.codepulse.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Transactional
    public void log(User user, String action, String details, String ipAddress) {
        AuditLog log = new AuditLog(user, action, details, ipAddress);
        auditLogRepository.save(log);
    }
}
