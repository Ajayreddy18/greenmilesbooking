package com.greenmiles.backend.driver.dto;

public record DriverDashboardResponse(
    long activeRides,
    long completedRides,
    long totalBookings,
    long totalEarnings
) {
}