package com.greenmiles.backend.booking.dto;

import com.greenmiles.backend.booking.BookingStatus;
import java.time.Instant;
import java.time.LocalDateTime;

public record BookingResponse(
        Long bookingId,
        Long userId,
        Long rideId,
        String passengerName,
        String passengerPhone,
        Integer seatNumber,
        BookingStatus status,
        Instant bookingTime,
        String rideStatus,
        String refundStatus,

        String startCity,
        String endCity,
        String driverName,
        String driverPhone,
        Double driverRating,
        String licenseNumber,

        String vehicleType,
        String vehicleNumber,
        String rcNumber,

        Integer price,
        LocalDateTime startTime,
        String paymentMethod
) {}