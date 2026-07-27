package com.greenmiles.backend.ride.dto;

import java.time.LocalDateTime;

import java.util.List;

public record RideDetailResponse(
        Long rideId,
        String startCity,
        String endCity,
        LocalDateTime startTime,
        String rideStatus,
        Integer availableSeats,
        Long driverId,
        String driverName,
        String vehicleType,
        Integer totalSeats,
        Integer price,
        List<Integer> bookedSeats
) {
}
