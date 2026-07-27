package com.greenmiles.backend.booking;

import com.greenmiles.backend.admin.PaymentLog;
import com.greenmiles.backend.admin.PaymentLogRepository;
import com.greenmiles.backend.booking.dto.BookingResponse;
import com.greenmiles.backend.booking.dto.CreateBookingRequest;
import com.greenmiles.backend.driver.DriverRepository;
import com.greenmiles.backend.notification.Notification;
import com.greenmiles.backend.notification.NotificationRepository;
import com.greenmiles.backend.notification.NotificationType;
import com.greenmiles.backend.ride.BoardingPoint;
import com.greenmiles.backend.ride.BoardingPointRepository;
import com.greenmiles.backend.ride.Car;
import com.greenmiles.backend.ride.CarRepository;
import com.greenmiles.backend.ride.Ride;
import com.greenmiles.backend.ride.RideEntityRepository;
import com.greenmiles.backend.ride.RideStatus;
import com.greenmiles.backend.user.User;
import com.greenmiles.backend.user.UserRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.greenmiles.backend.driver.Driver;
import com.greenmiles.backend.notification.EmailService;
@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final CancellationRepository cancellationRepository;
    private final UserRepository userRepository;
    private final RideEntityRepository rideRepository;
    private final BoardingPointRepository boardingPointRepository;
    private final NotificationRepository notificationRepository;
    private final PaymentLogRepository paymentLogRepository;
    private final DriverRepository driverRepository;
    private final CarRepository carRepository;
    private final EmailService emailService;

    public BookingService(
            BookingRepository bookingRepository,
            CancellationRepository cancellationRepository,
            UserRepository userRepository,
            RideEntityRepository rideRepository,
            BoardingPointRepository boardingPointRepository,
            NotificationRepository notificationRepository,
            PaymentLogRepository paymentLogRepository,
            DriverRepository driverRepository,
            CarRepository carRepository,
            EmailService emailService) {
        this.bookingRepository = bookingRepository;
        this.cancellationRepository = cancellationRepository;
        this.userRepository = userRepository;
        this.rideRepository = rideRepository;
        this.boardingPointRepository = boardingPointRepository;
        this.notificationRepository = notificationRepository;
        this.paymentLogRepository = paymentLogRepository;
        this.driverRepository = driverRepository;
        this.carRepository = carRepository;
        this.emailService = emailService;
    }

    @Transactional
    public BookingResponse create(CreateBookingRequest request) {
        boolean alreadyBooked = bookingRepository.existsByRideRideIdAndSeatNumberAndBookingStatusIn(
                request.rideId(), request.seatNumber(), List.of(BookingStatus.PENDING, BookingStatus.CONFIRMED));
        if (alreadyBooked) {
            throw new IllegalArgumentException("Seat already booked for this ride");
        }

        User user = userRepository.findById(request.userId()).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Ride ride = rideRepository.findById(request.rideId()).orElseThrow(() -> new IllegalArgumentException("Ride not found"));
        if (!(ride.getRideStatus() == RideStatus.ACTIVE || ride.getRideStatus() == RideStatus.FULL)) {
            throw new IllegalArgumentException("Ride is not open for booking");
        }
        if (ride.getAvailableSeats() == null || ride.getAvailableSeats() <= 0) {
            throw new IllegalArgumentException("No seats available for this ride");
        }
        

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setRide(ride);
        
        booking.setSeatNumber(request.seatNumber());
        booking.setBookingTime(Instant.now());
        booking.setBookingStatus(BookingStatus.CONFIRMED);
        Booking saved = bookingRepository.save(booking);
        ride.setAvailableSeats(Math.max(0, ride.getAvailableSeats() - 1));
        ride.setRideStatus(ride.getAvailableSeats() == 0 ? RideStatus.FULL : RideStatus.ACTIVE);
        rideRepository.save(ride);
        Driver driver = null;
        Car car = null;

        if (ride.getDriverId() != null){

            driver = driverRepository
                    .findById(ride.getDriverId())
                    .orElse(null);

            car = carRepository
                    .findByDriverId(ride.getDriverId())
                    .orElse(null);
        }
        String paymentMethod = normalizePaymentMethod(request.paymentMethod());
        createPaymentLog(saved, ride.getPrice(), "SUCCESS", paymentMethod);

        createAlert(
                user,
                "Booking Confirmed",
                "Your booking #" + saved.getBookingId() + " is confirmed."
        );

        if (user.getEmail() != null
                && !user.getEmail().isBlank()) {

            String body =
                    "GREEN MILES TICKET\n\n" +
                    "Booking ID: " + saved.getBookingId() + "\n\n" +

                    "Route:\n" +
                    ride.getStartCity().getCityName()
                    + " → " +
                    ride.getEndCity().getCityName()
                    + "\n\n" +

                    "Departure:\n" +
                    ride.getStartTime()
                    + "\n\n" +

                    "Seat Number:\n" +
                    saved.getSeatNumber()
                    + "\n\n" +

                    "Driver:\n" +
                    (driver != null ? driver.getFullName() : "N/A")
                    + "\n\n" +

                    "Driver Phone:\n" +
                    (driver != null ? driver.getPhone() : "N/A")
                    + "\n\n" +

                    "Vehicle Number:\n" +
                    (car != null ? car.getVehicleNumber() : "N/A")
                    + "\n\n" +

                    "Vehicle Type:\n" +
                    (car != null ? car.getVehicleType() : "N/A")
                    + "\n\n" +

                    "Amount:\nRs. "
                    + ride.getPrice()
                    + "\n\n" +

                    "Thank you for choosing Green Miles.";
                            
        emailService.sendEmail(
                user.getEmail(),
                "Green Miles Ticket #" + saved.getBookingId(),
                body
            );
        }
        User driverUser =
                userRepository.findById(ride.getDriverId())
                        .orElse(null);

        if (driverUser != null) {

            createAlert(
                    driverUser,
                    "New Passenger Booked",
                    user.getFullName()
                            + " booked seat "
                            + saved.getSeatNumber()
                            + " on ride "
                            + ride.getStartCity().getCityName()
                            + " → "
                            + ride.getEndCity().getCityName()
            );
        }


        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public BookingResponse getById(Long bookingId) {
        return toResponse(bookingRepository.findById(bookingId).orElseThrow(() -> new IllegalArgumentException("Booking not found")));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getUserBookings(Long userId) {
        return bookingRepository.findByUserUserIdOrderByBookingTimeDesc(userId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAllBookings() {

        return bookingRepository.findAll()
            .stream()
            .map(this::toResponse)
            .toList();
    }

    /*@Transactional(readOnly = true)
    public List<Integer> getBookedSeats(Long rideId) {

        List<Integer> seats = bookingRepository.findBookedSeatsByRideId(rideId);

        System.out.println("BOOKED SEATS FROM DB = " + seats);

        return seats;
    }*/
   @Transactional(readOnly = true)
    public List<Integer> getBookedSeats(Long rideId) {

        try {

            System.out.println("Fetching booked seats for rideId = " + rideId);

            List<Integer> seats =
                    bookingRepository.findBookedSeatsByRideId(rideId);

            System.out.println("BOOKED SEATS FROM DB = " + seats);

            return seats;

        } catch (Exception e) {

            System.out.println("ERROR INSIDE getBookedSeats()");
            e.printStackTrace();

            throw e;
        }
    }
    

    @Transactional
    public BookingResponse cancel(Long bookingId, String reason, CancelledBy cancelledBy) {
        Booking booking = bookingRepository.findById(bookingId).orElseThrow(() -> new IllegalArgumentException("Booking not found"));
        if (booking.getRide().getStartTime().isBefore(java.time.LocalDateTime.now())) {
            throw new IllegalArgumentException("Ride has already departed. Cancellation is not allowed.");
        }
        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new IllegalArgumentException("Booking is already cancelled");
        }
        booking.setBookingStatus(BookingStatus.CANCELLED);
        booking.setRefundAmount(booking.getRide().getPrice());
        booking.setRefundStatus("PENDING");
        bookingRepository.save(booking);
        Ride ride = booking.getRide();
        if (ride != null && ride.getRideStatus() != RideStatus.COMPLETED && ride.getRideStatus() != RideStatus.CANCELLED) {
            int nextSeats = (ride.getAvailableSeats() == null ? 0 : ride.getAvailableSeats()) + 1;
            ride.setAvailableSeats(nextSeats);
            ride.setRideStatus(RideStatus.ACTIVE);
            rideRepository.save(ride);
        }

        Cancellation cancellation = new Cancellation();
        cancellation.setBooking(booking);
        cancellation.setCancelledBy(cancelledBy);
        cancellation.setReason(reason);
        cancellation.setCancelledAt(Instant.now());
        cancellationRepository.save(cancellation);
        createPaymentLog(booking, -booking.getRide().getPrice(), "REFUND_PROCESSED", "WALLET");
        createAlert(
                booking.getUser(),
                "Booking Cancelled",
                "Your booking #" + booking.getBookingId() + " has been cancelled. Reason: " + reason);
        return toResponse(booking);
    }

    private void createAlert(User user, String title, String message) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(NotificationType.ALERT);
        notification.setRead(Boolean.FALSE);
        notification.setCreatedAt(Instant.now());
        notificationRepository.save(notification);
    }

    private BookingResponse toResponse(Booking booking) {
        
        Ride ride = booking.getRide();

        Driver driver = null;
        if (ride.getDriverId() != null){
        
            driver = driverRepository
                    .findById(ride.getDriverId())
                    .orElse(null);

        }

        Car car = null;
        if (ride.getDriverId() != null) {
            car = carRepository
                    .findByDriverId(ride.getDriverId())
                    .orElse(null);
        }

        System.out.println("Ride Driver ID = " + ride.getDriverId());
        System.out.println("Driver Found = " + driver);

        return new BookingResponse(
                booking.getBookingId(),
                booking.getUser().getUserId(),
                ride.getRideId(),
                booking.getUser().getFullName(),
                booking.getUser().getPhone(),
                booking.getSeatNumber(),
                booking.getBookingStatus(),
                booking.getBookingTime(),
                ride.getRideStatus().name(),
                booking.getRefundStatus(),

                ride.getStartCity().getCityName(),
                ride.getEndCity().getCityName(),

                driver != null ? driver.getFullName() : null,
                driver != null ? driver.getPhone() : null,
                driver != null ? driver.getRating() : null,
                driver != null ? driver.getLicenseNumber() : null,

                car != null ? car.getVehicleType() : null,
                car != null ? car.getVehicleNumber() : null,
                car != null ? car.getRcNumber() : null,

                ride.getPrice(),
                ride.getStartTime(),
                "SUCCESS"
        );
    }

    private void createPaymentLog(Booking booking, int amount, String status, String method) {
        PaymentLog paymentLog = new PaymentLog();
        paymentLog.setBooking(booking);
        paymentLog.setUser(booking.getUser());
        paymentLog.setRide(booking.getRide());
        paymentLog.setAmount(amount);
        paymentLog.setStatus(status);
        paymentLog.setMethod(method);
        paymentLog.setReferenceCode("PAY-" + booking.getBookingId() + "-" + Instant.now().toEpochMilli());
        paymentLog.setCreatedAt(Instant.now());
        paymentLogRepository.save(paymentLog);
    }

    private String normalizePaymentMethod(String method) {
        if (method == null || method.trim().isEmpty()) return "DUMMY";
        return method.trim().toUpperCase();
    }
}
