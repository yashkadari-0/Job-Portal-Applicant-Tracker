package com.jobportal.service;

import com.jobportal.dto.ApplicationResponse;
import com.jobportal.entity.ApplicationStatus;
import com.jobportal.entity.JobApplication;
import com.jobportal.exception.ApiException;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class ApplicationService {
    private final ApplicationRepository applications;
    private final UserRepository users;
    private final JobService jobService;
    private final Path uploadDirectory;

    public ApplicationService(ApplicationRepository applications, UserRepository users, JobService jobService,
                              @Value("${app.upload-dir:uploads/resumes}") String uploadDirectory) {
        this.applications = applications;
        this.users = users;
        this.jobService = jobService;
        this.uploadDirectory = Paths.get(uploadDirectory).toAbsolutePath().normalize();
    }

    @Transactional
    public ApplicationResponse apply(Long jobId, Long candidateId, MultipartFile resume) {
        if (resume == null || resume.isEmpty() || !"application/pdf".equalsIgnoreCase(resume.getContentType())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please upload a PDF resume");
        }
        if (resume.getSize() > 5L * 1024 * 1024) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Resume must be 5 MB or smaller");
        }
        try {
            byte[] signature = resume.getBytes();
            if (signature.length < 5 || signature[0] != '%' || signature[1] != 'P'
                    || signature[2] != 'D' || signature[3] != 'F' || signature[4] != '-') {
                throw new ApiException(HttpStatus.BAD_REQUEST, "The uploaded file is not a valid PDF");
            }
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unable to read the uploaded resume");
        }
        if (applications.existsByJobIdAndCandidateId(jobId, candidateId)) {
            throw new ApiException(HttpStatus.CONFLICT, "You have already applied to this job");
        }
        Path savedFile = uploadDirectory.resolve(UUID.randomUUID() + ".pdf").normalize();
        if (!savedFile.startsWith(uploadDirectory)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid resume filename");
        }
        try {
            Files.createDirectories(uploadDirectory);
            resume.transferTo(savedFile);
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to save the uploaded resume");
        }
        var application = new JobApplication();
        application.setJob(jobService.findJob(jobId));
        application.setCandidate(users.findById(candidateId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Candidate not found")));
        application.setResumeFilePath(savedFile.toString());
        return toResponse(applications.save(application));
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> myApplications(Long candidateId) {
        return applications.findByCandidateIdOrderByAppliedAtDesc(candidateId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> forJob(Long jobId, Long recruiterId) {
        jobService.findOwnedJob(jobId, recruiterId);
        return applications.findByJobIdOrderByAppliedAtDesc(jobId).stream().map(this::toResponse).toList();
    }

    @Transactional
    public ApplicationResponse updateStatus(Long applicationId, Long recruiterId, ApplicationStatus status) {
        var application = findApplication(applicationId);
        jobService.findOwnedJob(application.getJob().getId(), recruiterId);
        application.setStatus(status);
        return toResponse(applications.save(application));
    }

    @Transactional(readOnly = true)
    public Path resumePath(Long applicationId, Long recruiterId) {
        var application = findApplication(applicationId);
        jobService.findOwnedJob(application.getJob().getId(), recruiterId);
        Path path = Paths.get(application.getResumeFilePath()).toAbsolutePath().normalize();
        if (!path.startsWith(uploadDirectory) || !Files.isRegularFile(path)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Resume file not found");
        }
        return path;
    }

    private JobApplication findApplication(Long id) {
        return applications.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found"));
    }

    private ApplicationResponse toResponse(JobApplication application) {
        return new ApplicationResponse(application.getId(), application.getJob().getId(),
                application.getJob().getTitle(), application.getJob().getCompany(),
                application.getCandidate().getId(), application.getCandidate().getFullName(),
                application.getCandidate().getEmail(), application.getStatus(), application.getAppliedAt());
    }
}