package com.jobportal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record JobRequest(
        @NotBlank @Size(max = 160) String title,
        @NotBlank @Size(max = 160) String company,
        @NotBlank @Size(max = 160) String location,
        @NotBlank @Size(max = 500) String skills,
        @Size(max = 100) String salaryRange,
        @NotBlank @Size(max = 10000) String description) {
}