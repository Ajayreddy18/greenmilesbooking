package com.greenmiles.backend.booking;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByRideRideIdAndBookingStatusIn(
        Long rideId,
        List<BookingStatus> statuses
    );

    List<Booking> findByRideRideIdAndBookingStatus(
        Long rideId,
        BookingStatus bookingStatus
    );

    boolean existsByRideRideIdAndSeatNumberAndBookingStatusIn(
        Long rideId,
        Integer seatNumber,
        List<BookingStatus> activeStatuses
    );

    List<Booking> findByUserUserIdOrderByBookingTimeDesc(Long userId);

    List<Booking> findByRideDriverIdOrderByBookingIdDesc(Long driverId);

    @Query("""
        SELECT b.seatNumber
        FROM Booking b
        WHERE b.ride.rideId = :rideId
        AND b.bookingStatus = com.greenmiles.backend.booking.BookingStatus.CONFIRMED
    """)
    List<Integer> findBookedSeatsByRideId(Long rideId);

    long countByBookingStatus(BookingStatus bookingStatus);
}