package com.codepulse.dto;

import com.codepulse.entity.IssueComment;
import java.time.LocalDateTime;

public class IssueCommentDto {
    private Long id;
    private Long issueId;
    private Long userId;
    private String userName;
    private String comment;
    private LocalDateTime createdAt;

    public IssueCommentDto() {}

    public IssueCommentDto(IssueComment comment) {
        this.id = comment.getId();
        if (comment.getIssue() != null) {
            this.issueId = comment.getIssue().getId();
        }
        if (comment.getUser() != null) {
            this.userId = comment.getUser().getId();
            this.userName = comment.getUser().getName();
        }
        this.comment = comment.getComment();
        this.createdAt = comment.getCreatedAt();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getIssueId() { return issueId; }
    public void setIssueId(Long issueId) { this.issueId = issueId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
