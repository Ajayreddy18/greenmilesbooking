package com.greenmiles.backend.driver;

import com.greenmiles.backend.booking.Booking;
import com.greenmiles.backend.booking.BookingRepository;
import com.greenmiles.backend.booking.BookingStatus;
import com.greenmiles.backend.courier.CourierOrder;
import com.greenmiles.backend.courier.CourierOrderRepository;
import com.greenmiles.backend.courier.CourierOrderService;
import com.greenmiles.backend.driver.dto.DriverDashboardResponse;
import com.greenmiles.backend.driver.dto.DriverPassengerResponse;
import com.greenmiles.backend.driver.dto.DriverRideResponse;
import com.greenmiles.backend.driver.dto.GpsPointResponse;
import com.greenmiles.backend.driver.dto.GpsUpdateRequest;
import com.greenmiles.backend.ride.Ride;
import com.greenmiles.backend.ride.RideEntityRepository;
import com.greenmiles.backend.ride.RideStatus;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.greenmiles.backend.booking.BookingRepository;
import com.greenmiles.backend.booking.Booking;
import com.greenmiles.backend.booking.BookingStatus;
import com.greenmiles.backend.driver.dto.DriverDashboardResponse;





@Service
public class DriverService {

    private final DriverRepository driverRepository;
    private final RideEntityRepository rideRepository;
    private final GpsTrackingRepository gpsTrackingRepository;
    private final CourierOrderRepository courierOrderRepository;
    private final BookingRepository bookingRepository;
    public DriverService(
            DriverRepository driverRepository,
            RideEntityRepository rideRepository,
            GpsTrackingRepository gpsTrackingRepository,
            CourierOrderRepository courierOrderRepository,
            BookingRepository bookingRepository) {
        this.driverRepository = driverRepository;
        this.rideRepository = rideRepository;
        this.gpsTrackingRepository = gpsTrackingRepository;
        this.courierOrderRepository = courierOrderRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional
    public List<DriverRideResponse> getDriverRides(Long driverId) {
        if (!driverRepository.existsById(driverId)) {
            throw new IllegalArgumentException("Driver not found");
        }

        List<Ride> rides = 
        rideRepository.findByDriverIdOrderByStartTimeDesc(driverId);

        for (Ride ride: rides){

            if (

                ride.getRideStatus() == RideStatus.ACTIVE &&
                ride.getStartTime().isBefore(LocalDateTime.now())
            ){
                ride.setRideStatus(RideStatus.COMPLETED);

                rideRepository.save(ride);
            }
        }
        return rides.stream()
        .map(r -> new DriverRideResponse(
                        r.getRideId(), r.getDriverId(), r.getStartCity().getCityName(), r.getEndCity().getCityName(), r.getRideStatus(), r.getStartTime(), r.getAvailableSeats()))
                .toList();
    }

    @Transactional
    public DriverRideResponse updateRideStatus(Long driverId, Long rideId, RideStatus rideStatus) {
        if (!driverRepository.existsById(driverId)) {
            throw new IllegalArgumentException("Driver not found");
        }
        Ride ride = rideRepository.findById(rideId).orElseThrow(() -> new IllegalArgumentException("Ride not found"));
        if (!ride.getDriverId().equals(driverId)) {
            throw new IllegalArgumentException("Ride does not belong to driver");
        }
        ride.setRideStatus(rideStatus);
        Ride saved = rideRepository.save(ride);
        return new DriverRideResponse(
                saved.getRideId(), saved.getDriverId(), saved.getStartCity().getCityName(), saved.getEndCity().getCityName(), saved.getRideStatus(), saved.getStartTime(), saved.getAvailableSeats());
    }
    @Transactional(readOnly = true)
    public DriverDashboardResponse getDashboard(Long driverId) {

        List<DriverRideResponse> rides = getDriverRides(driverId);

        long activeRides =
                rides.stream()
                        .filter(r -> r.status() == RideStatus.ACTIVE)
                        .count();

        long completedRides =
                rides.stream()
                        .filter(r -> r.status() == RideStatus.COMPLETED)
                        .count();

        List<Booking> bookings =
                bookingRepository.findByRideDriverIdOrderByBookingIdDesc(driverId);

        long totalBookings =
                bookings.stream()
                        .filter(b -> b.getBookingStatus() == BookingStatus.CONFIRMED)
                        .count();

        long totalEarnings =
                bookings.stream()
                        .filter(b -> b.getBookingStatus() == BookingStatus.CONFIRMED)
                        .mapToLong(b -> b.getRide().getPrice())
                        .sum();

        return new DriverDashboardResponse(
                activeRides,
                completedRides,
                totalBookings,
                totalEarnings
        );
    }
    @Transactional
    public GpsPointResponse addGpsPoint(GpsUpdateRequest request) {
        Driver driver =
                driverRepository.findById(request.driverId()).orElseThrow(() -> new IllegalArgumentException("Driver not found"));
        Ride ride = null;
        CourierOrder courierOrder = null;
        if (request.courierOrderId() != null) {
            courierOrder = courierOrderRepository
                    .findById(request.courierOrderId())
                    .orElseThrow(() -> new IllegalArgumentException("Courier order not found"));
            if (courierOrder.getDriver() == null || !courierOrder.getDriver().getDriverId().equals(request.driverId())) {
                throw new IllegalArgumentException("Courier order is not assigned to this driver");
            }
            if (CourierOrderService.STATUS_PICKUP_PENDING.equals(courierOrder.getStatus())
                    || CourierOrderService.STATUS_CANCELLED.equals(courierOrder.getStatus())
                    || CourierOrderService.STATUS_DELIVERED.equals(courierOrder.getStatus())) {
                throw new IllegalArgumentException("Courier GPS updates are not allowed in current status");
            }
        } else if (request.rideId() != null) {
            ride = rideRepository.findById(request.rideId()).orElseThrow(() -> new IllegalArgumentException("Ride not found"));
        }

        GpsTracking gps = new GpsTracking();
        gps.setDriver(driver);
        gps.setRide(ride);
        gps.setCourierOrder(courierOrder);
        gps.setLatitude(request.latitude());
        gps.setLongitude(request.longitude());
        gps.setSpeed(request.speed());
        gps.setHeading(request.heading());
        gps.setRecordedAt(LocalDateTime.now());
        gps.setCreatedAt(Instant.now());
        return toPoint(gpsTrackingRepository.save(gps));
    }

    @Transactional(readOnly = true)
    public List<GpsPointResponse> getDriverTracking(Long driverId) {
        return gpsTrackingRepository.findTop20ByDriverDriverIdOrderByRecordedAtDesc(driverId).stream()
                .map(this::toPoint)
                .toList();
    }

    private GpsPointResponse toPoint(GpsTracking gps) {
        return new GpsPointResponse(
                gps.getGpsId(),
                gps.getDriver().getDriverId(),
                gps.getRide() != null ? gps.getRide().getRideId() : null,
                gps.getCourierOrder() != null ? gps.getCourierOrder().getCourierOrderId() : null,
                gps.getLatitude(),
                gps.getLongitude(),
                gps.getSpeed(),
                gps.getHeading(),
                gps.getRecordedAt());
    }
    @Transactional(readOnly = true)
    public List<DriverPassengerResponse> getDriverPassengers(Long driverId) {

        System.out.println("Driver ID = "+ driverId);

        List<Booking> bookings = bookingRepository.findByRideDriverIdOrderByBookingIdDesc(driverId);

        System.out.println("Bookings found = "+ bookings.size());

        bookings.forEach(b ->
            System.out.println("Booking: "+b.getBookingId()
            +",Passenger: "+ b.getUser().getFullName())
        );

        return bookings.stream()
            .map(b -> new DriverPassengerResponse(
                b.getBookingId(),
                b.getUser().getFullName(),
                b.getUser().getPhone(),
                b.getSeatNumber(),
                b.getRide().getStartCity().getCityName(),
                b.getRide().getEndCity().getCityName()
        ))
        .toList();
    }
}

