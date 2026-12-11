package com.jobportal.dto;

import com.jobportal.entity.UserRole;

public record AuthResponse(String token, Long userId, String fullName, String email, UserRole role) {
}