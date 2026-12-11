package com.jobportal.controller;

import com.jobportal.dto.JobRequest;
import com.jobportal.dto.JobResponse;
import com.jobportal.security.PortalPrincipal;
import com.jobportal.service.JobService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
public class JobController {
    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping
    public List<JobResponse> search(@RequestParam(required = false) String keyword,
                                    @RequestParam(required = false) String location) {
        return jobService.search(keyword, location);
    }

    @GetMapping("/{id}")
    public JobResponse get(@PathVariable Long id) {
        return jobService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public JobResponse create(@Valid @RequestBody JobRequest request, @AuthenticationPrincipal PortalPrincipal principal) {
        return jobService.create(request, principal.id());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public JobResponse update(@PathVariable Long id, @Valid @RequestBody JobRequest request,
                              @AuthenticationPrincipal PortalPrincipal principal) {
        return jobService.update(id, request, principal.id());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public void delete(@PathVariable Long id, @AuthenticationPrincipal PortalPrincipal principal) {
        jobService.delete(id, principal.id());
    }

    @GetMapping("/my-jobs")
    @PreAuthorize("hasRole('RECRUITER')")
    public List<Map<String, Object>> myJobs(@AuthenticationPrincipal PortalPrincipal principal) {
        return jobService.myJobsWithApplicantCounts(principal.id());
    }
}