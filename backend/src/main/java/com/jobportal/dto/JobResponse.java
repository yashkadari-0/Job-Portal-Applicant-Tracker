package com.jobportal.dto;

import java.time.LocalDateTime;

public record JobResponse(Long id, Long recruiterId, String title, String company, String location,
                          String skills, String salaryRange, String description, LocalDateTime createdAt) {
}