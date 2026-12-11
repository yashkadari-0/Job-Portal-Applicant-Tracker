package com.jobportal.controller;

import com.jobportal.dto.ApplicationResponse;
import com.jobportal.dto.ApplicationStatusRequest;
import com.jobportal.security.PortalPrincipal;
import com.jobportal.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.core.io.UrlResource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('CANDIDATE')")
    public ApplicationResponse apply(@RequestParam Long jobId, @RequestParam("resume") MultipartFile resume,
                                     @AuthenticationPrincipal PortalPrincipal principal) {
        return applicationService.apply(jobId, principal.id(), resume);
    }

    @GetMapping("/my-applications")
    @PreAuthorize("hasRole('CANDIDATE')")
    public List<ApplicationResponse> myApplications(@AuthenticationPrincipal PortalPrincipal principal) {
        return applicationService.myApplications(principal.id());
    }

    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasRole('RECRUITER')")
    public List<ApplicationResponse> forJob(@PathVariable Long jobId, @AuthenticationPrincipal PortalPrincipal principal) {
        return applicationService.forJob(jobId, principal.id());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('RECRUITER')")
    public ApplicationResponse updateStatus(@PathVariable Long id, @Valid @RequestBody ApplicationStatusRequest request,
                                            @AuthenticationPrincipal PortalPrincipal principal) {
        return applicationService.updateStatus(id, principal.id(), request.status());
    }

    @GetMapping("/{id}/resume")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<org.springframework.core.io.Resource> resume(@PathVariable Long id,
                                                                        @AuthenticationPrincipal PortalPrincipal principal) throws IOException {
        Path path = applicationService.resumePath(id, principal.id());
        var resource = new UrlResource(path.toUri());
        var disposition = ContentDisposition.attachment().filename("resume-" + id + ".pdf").build();
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .body(resource);
    }
}