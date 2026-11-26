package com.codepulse.repository;

import com.codepulse.entity.Project;
import com.codepulse.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByUserOrderByUploadDateDesc(User user);
    List<Project> findAllByOrderByUploadDateDesc();
    long countByUser(User user);
}
