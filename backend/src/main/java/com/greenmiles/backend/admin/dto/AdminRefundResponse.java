package com.greenmiles.backend.admin.dto;


public record AdminRefundResponse(
        Long bookingId,
        String route,
        String status,
        Integer refundAmount
) {}