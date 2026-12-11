package com.jobportal.dto;

import com.jobportal.entity.ApplicationStatus;

import java.time.LocalDateTime;

public record ApplicationResponse(Long id, Long jobId, String jobTitle, String company,
                                  Long candidateId, String candidateName, String candidateEmail,
                                  ApplicationStatus status, LocalDateTime appliedAt) {
}