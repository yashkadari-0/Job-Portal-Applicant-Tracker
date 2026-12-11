package com.jobportal.service;

import com.jobportal.dto.JobRequest;
import com.jobportal.dto.JobResponse;
import com.jobportal.entity.Job;
import com.jobportal.exception.ApiException;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class JobService {
    private final JobRepository jobs;
    private final UserRepository users;
    private final JdbcTemplate jdbcTemplate;

    public JobService(JobRepository jobs, UserRepository users, JdbcTemplate jdbcTemplate) {
        this.jobs = jobs;
        this.users = users;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public List<JobResponse> search(String keyword, String location) {
        return jobs.search(blankToNull(keyword), blankToNull(location)).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public JobResponse get(Long id) {
        return toResponse(findJob(id));
    }

    @Transactional
    public JobResponse create(JobRequest request, Long recruiterId) {
        var job = new Job();
        job.setRecruiter(users.findById(recruiterId).orElseThrow(() -> notFound("Recruiter not found")));
        apply(job, request);
        return toResponse(jobs.save(job));
    }

    @Transactional
    public JobResponse update(Long id, JobRequest request, Long recruiterId) {
        var job = findOwnedJob(id, recruiterId);
        apply(job, request);
        return toResponse(jobs.save(job));
    }

    @Transactional
    public void delete(Long id, Long recruiterId) {
        jobs.delete(findOwnedJob(id, recruiterId));
    }

    @Transactional(readOnly = true)
    public List<java.util.Map<String, Object>> myJobsWithApplicantCounts(Long recruiterId) {
        return jdbcTemplate.queryForList("""
                SELECT j.id, j.title, j.company, j.location, j.skills, j.salary_range AS salaryRange,
                       j.description, j.created_at AS createdAt, COUNT(a.id) AS applicantCount
                FROM jobs j LEFT JOIN applications a ON a.job_id = j.id
                WHERE j.recruiter_id = ?
                GROUP BY j.id, j.title, j.company, j.location, j.skills, j.salary_range, j.description, j.created_at
                ORDER BY j.created_at DESC
                """, recruiterId);
    }

    @Transactional(readOnly = true)
    public Job findJob(Long id) {
        return jobs.findById(id).orElseThrow(() -> notFound("Job not found"));
    }

    @Transactional(readOnly = true)
    public Job findOwnedJob(Long id, Long recruiterId) {
        Job job = findJob(id);
        if (!job.getRecruiter().getId().equals(recruiterId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not own this job");
        }
        return job;
    }

    private void apply(Job job, JobRequest request) {
        job.setTitle(request.title().trim());
        job.setCompany(request.company().trim());
        job.setLocation(request.location().trim());
        job.setSkills(request.skills().trim());
        job.setSalaryRange(request.salaryRange() == null ? null : request.salaryRange().trim());
        job.setDescription(request.description().trim());
    }

    private JobResponse toResponse(Job job) {
        return new JobResponse(job.getId(), job.getRecruiter().getId(), job.getTitle(), job.getCompany(),
                job.getLocation(), job.getSkills(), job.getSalaryRange(), job.getDescription(), job.getCreatedAt());
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, message);
    }
}