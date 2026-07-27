package com.greenmiles.backend.admin.dto;

import java.time.Instant;

public record AdminUserResponse(
        Long userId,
        String fullName,
        String email,
        String phone,
        String accountStatus,
        Instant createdAt
) {}