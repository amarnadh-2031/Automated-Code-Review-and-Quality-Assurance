package com.codepulse.repository;

import com.codepulse.entity.Issue;
import com.codepulse.entity.IssueComment;
import com.codepulse.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IssueCommentRepository extends JpaRepository<IssueComment, Long> {
    List<IssueComment> findByIssueOrderByCreatedAtAsc(Issue issue);
    List<IssueComment> findByIssueIdOrderByCreatedAtAsc(Long issueId);
    void deleteByIssue(Issue issue);
    void deleteByUser(User user);
}
