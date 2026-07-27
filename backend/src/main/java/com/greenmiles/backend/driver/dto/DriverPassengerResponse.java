package com.greenmiles.backend.driver.dto;


public record DriverPassengerResponse(
    Long bookingId,
    String passengerName,
    String passengerPhone,
    Integer seatNumber,
    String startCity,
    String endCity
) {}
