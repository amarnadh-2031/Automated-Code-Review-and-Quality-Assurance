package com.codepulse.service;

import com.codepulse.dto.UserDto;
import com.codepulse.entity.AuditLog;
import com.codepulse.entity.Issue;
import com.codepulse.entity.Project;
import com.codepulse.entity.User;
import com.codepulse.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectService projectService;

    @Autowired
    private IssueRepository issueRepository;

    @Autowired
    private IssueCommentRepository issueCommentRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    public UserDto getUserProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        return new UserDto(user);
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserDto::new)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        // Unassign issues assigned to this user
        List<Issue> assignedIssues = issueRepository.findByAssignedToId(id);
        for (Issue issue : assignedIssues) {
            issue.setAssignedTo(null);
            issueRepository.save(issue);
        }

        // Preserve audit trail without breaking foreign key
        List<AuditLog> logs = auditLogRepository.findByUser(user);
        for (AuditLog log : logs) {
            log.setUser(null);
            auditLogRepository.save(log);
        }

        issueCommentRepository.deleteByUser(user);
        notificationRepository.deleteByUser(user);

        List<Project> userProjects = projectRepository.findByUserOrderByUploadDateDesc(user);
        for (Project project : userProjects) {
            projectService.deleteProjectCascade(project);
        }

        userRepository.delete(user);
    }
}
