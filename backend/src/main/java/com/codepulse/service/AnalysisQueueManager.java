package com.codepulse.service;

import com.codepulse.entity.*;
import com.codepulse.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import java.io.File;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AnalysisQueueManager {

    private static final Logger log = LoggerFactory.getLogger(AnalysisQueueManager.class);

    @Value("${app.worker.count:2}")
    private int workerCount;

    private ThreadPoolTaskExecutor executor;
    private final ConcurrentHashMap<String, Long> activeWorkers = new ConcurrentHashMap<>();

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ReviewJobRepository reviewJobRepository;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private IssueRepository issueRepository;

    @Autowired
    private CodeReviewReportRepository codeReviewReportRepository;

    @Autowired
    private EmailDeliveryRepository emailDeliveryRepository;

    @Autowired
    @Lazy
    private CodeAnalyzerService codeAnalyzerService;

    @PostConstruct
    public void init() {
        executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(workerCount); // configurable concurrent workers
        executor.setMaxPoolSize(workerCount + 4);
        executor.setQueueCapacity(200);
        executor.setThreadNamePrefix("AnalysisWorker-");
        executor.initialize();
        log.info("CodePulse AnalysisQueueManager initialized with {} parallel worker threads.", workerCount);
    }

    @PreDestroy
    public void shutdown() {
        if (executor != null) {
            executor.shutdown();
        }
    }

    public synchronized void submitProject(Long projectId) {
        Project project = projectRepository.findById(projectId).orElse(null);
        if (project == null) {
            log.warn("Cannot submit project for analysis: Project ID {} not found", projectId);
            return;
        }

        // Check if there is an existing job for this project
        ReviewJob job = reviewJobRepository.findByProject(project)
                .orElseGet(() -> {
                    ReviewJob newJob = new ReviewJob();
                    newJob.setJobId(UUID.randomUUID().toString());
                    newJob.setProject(project);
                    newJob.setDeveloper(project.getUser());
                    newJob.setProjectName(project.getProjectName());
                    newJob.setTechnology(project.getLanguage());
                    newJob.setFilePath(project.getFilePath());
                    newJob.setFileName(new File(project.getFilePath()).getName());
                    newJob.setFileSize(project.getFileSize());
                    newJob.setStatus(ReviewJob.JobStatus.QUEUED);
                    return reviewJobRepository.save(newJob);
                });

        submitProjectJob(job.getId());
    }

    public synchronized void submitProjectJob(Long jobId) {
        ReviewJob job = reviewJobRepository.findById(jobId).orElse(null);
        if (job == null) {
            log.warn("Cannot submit job: Job ID {} not found", jobId);
            return;
        }

        job.setStatus(ReviewJob.JobStatus.QUEUED);
        job.setProgressPercentage(0);
        job.setCurrentProcessingStep("Queued for review");
        job.setErrorMessage(null);
        reviewJobRepository.save(job);

        executor.execute(() -> {
            String threadName = Thread.currentThread().getName();
            activeWorkers.put(threadName, jobId);
            try {
                log.info("Worker thread {} picked up job ID {}", threadName, jobId);
                codeAnalyzerService.analyzeJob(jobId);
            } catch (Exception ex) {
                log.error("Error analyzing job {} in background worker", jobId, ex);
            } finally {
                activeWorkers.remove(threadName);
            }
        });
        log.info("Review job {} successfully submitted to background analysis queue.", jobId);
    }

    /**
     * Cancels a queued or currently processing job.
     */
    public synchronized boolean cancelJob(Long jobId) {
        Optional<ReviewJob> jobOpt = reviewJobRepository.findById(jobId);
        if (jobOpt.isPresent()) {
            ReviewJob job = jobOpt.get();
            if (job.getStatus() == ReviewJob.JobStatus.QUEUED || job.getStatus() == ReviewJob.JobStatus.WAITING_FOR_PROCESSING) {
                // Direct cancel: set status to FAILED, error message to "Cancelled by user"
                job.setStatus(ReviewJob.JobStatus.FAILED);
                job.setErrorMessage("Cancelled by user");
                job.setCurrentProcessingStep("Cancelled");
                job.setCompletedAt(LocalDateTime.now());
                reviewJobRepository.save(job);
                
                Project project = job.getProject();
                if (project != null) {
                    project.setStatus(Project.Status.FAILED);
                    projectRepository.save(project);
                }
                log.info("Queue-level job {} cancelled directly", jobId);
                return true;
            } else if (job.getStatus() == ReviewJob.JobStatus.PROCESSING 
                    || job.getStatus() == ReviewJob.JobStatus.AI_ANALYSIS_IN_PROGRESS 
                    || job.getStatus() == ReviewJob.JobStatus.GENERATING_REPORT) {
                // Processing cancel: set status to FAILED and message to "Cancelled by user".
                // The running thread will detect this at the next check, clean up and exit.
                job.setStatus(ReviewJob.JobStatus.FAILED);
                job.setErrorMessage("Cancelled by user");
                job.setCurrentProcessingStep("Cancellation requested...");
                reviewJobRepository.save(job);
                log.info("Processing job {} marked for safe cancellation", jobId);
                return true;
            }
        }
        return false;
    }

    /**
     * Retries a failed job (or retry email sending if only email failed).
     */
    public synchronized void retryJob(Long jobId) {
        Optional<ReviewJob> jobOpt = reviewJobRepository.findById(jobId);
        if (jobOpt.isPresent()) {
            ReviewJob job = jobOpt.get();
            
            // Smart retry: If email delivery failed but code review completed successfully, retry only email delivery!
            Optional<EmailDelivery> edOpt = emailDeliveryRepository.findByReviewJob(job);
            if (job.getStatus() == ReviewJob.JobStatus.COMPLETED && 
                edOpt.isPresent() && 
                edOpt.get().getEmailStatus() == EmailDelivery.EmailStatus.FAILED) {
                
                log.info("Retrying only email delivery for completed job ID {}", jobId);
                EmailDelivery ed = edOpt.get();
                ed.setRetryCount(ed.getRetryCount() + 1);
                ed.setEmailStatus(EmailDelivery.EmailStatus.SENDING);
                emailDeliveryRepository.save(ed);

                executor.execute(() -> {
                    try {
                        Optional<Analysis> analysisOpt = analysisRepository.findByProject(job.getProject());
                        if (analysisOpt.isPresent()) {
                            Analysis a = analysisOpt.get();
                            List<Issue> issues = issueRepository.findByAnalysis(a);
                            int critical = (int) issues.stream().filter(i -> i.getSeverity() == Issue.Severity.CRITICAL).count();
                            int high = (int) issues.stream().filter(i -> i.getSeverity() == Issue.Severity.HIGH).count();
                            
                            Optional<CodeReviewReport> reportOpt = codeReviewReportRepository.findByReviewJob(job);
                            String pdfPath = reportOpt.map(CodeReviewReport::getPdfPath).orElse(null);

                            codeAnalyzerService.triggerEmailDelivery(job, a, critical, high, pdfPath);
                        }
                    } catch (Exception ex) {
                        log.error("Failed to retry email delivery for job {}", jobId, ex);
                    }
                });
                return;
            }

            // Normal retry: rerun full review process
            job.setStatus(ReviewJob.JobStatus.QUEUED);
            job.setProgressPercentage(0);
            job.setCurrentProcessingStep("Retrying... Queued");
            job.setErrorMessage(null);
            job.setRetryCount(job.getRetryCount() + 1);
            reviewJobRepository.save(job);

            submitProjectJob(job.getId());
        }
    }

    public List<Map<String, Object>> getWorkerStatus() {
        List<Map<String, Object>> workers = new ArrayList<>();
        // Populate standard count of threads
        for (int i = 1; i <= workerCount; i++) {
            String threadName = "AnalysisWorker-" + i;
            Map<String, Object> map = new HashMap<>();
            map.put("id", i);
            map.put("name", threadName);
            
            Long jobId = activeWorkers.get(threadName);
            if (jobId != null) {
                map.put("status", "BUSY");
                map.put("jobId", jobId);
                reviewJobRepository.findById(jobId).ifPresent(job -> {
                    map.put("projectName", job.getProjectName());
                    map.put("step", job.getCurrentProcessingStep());
                    map.put("progress", job.getProgressPercentage());
                });
            } else {
                map.put("status", "IDLE");
                map.put("jobId", null);
            }
            workers.add(map);
        }
        return workers;
    }

    public long getPendingJobsCount() {
        return activeWorkers.values().size(); // Approximate
    }

    public long getProcessingJobsCount() {
        return activeWorkers.size();
    }
}
