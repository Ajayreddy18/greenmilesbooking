package com.greenmiles.backend.ride;

import com.greenmiles.backend.ride.dto.RideSearchResponse;
import com.greenmiles.backend.ride.dto.CityResponse;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.greenmiles.backend.ride.Car;
import com.greenmiles.backend.ride.CarRepository;
import com.greenmiles.backend.user.User;
import com.greenmiles.backend.user.UserRepository;
import com.greenmiles.backend.ride.dto.RideDetailResponse;
import com.greenmiles.backend.booking.Booking;
import com.greenmiles.backend.booking.BookingRepository;
import com.greenmiles.backend.booking.BookingStatus;




@Service
public class RideService {

    private final RideRepository rideRepository;
    private final CityRepository cityRepository;
    private final CarRepository carRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    public RideService(RideRepository rideRepository, CityRepository cityRepository, CarRepository carRepository, UserRepository userRepository, BookingRepository bookingRepository) {
        this.rideRepository = rideRepository;
        this.cityRepository = cityRepository;
        this.carRepository = carRepository;
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
    }

    /*@Transactional(readOnly = true)
    public List<RideSearchResponse> search(Long startCityId, Long endCityId, LocalDate date) {
        LocalDateTime from = date.atStartOfDay();
        LocalDateTime to = date.plusDays(1).atStartOfDay().minusNanos(1);

        return rideRepository
                .searchRides(startCityId, endCityId, List.of(RideStatus.ACTIVE, RideStatus.FULL), from, to)
                .stream()
                .map(ride -> {
                    Car car = carRepository.findById(ride.getCarId()).orElse(null);
                    User driver = userRepository.findById(ride.getDriverId()).orElse(null);
                    return new RideSearchResponse(
                        ride.getRideId(),
                        ride.getStartCity().getCityName(),
                        ride.getEndCity().getCityName(),
                        ride.getStartTime(),
                        ride.getRideStatus(),
                        ride.getAvailableSeats(),
                        ride.getDriverId(),
                        driver != null ? driver.getFullName() : "Unknown Driver",
                        ride.getPrice(),
                        car != null ? car.getVehicleType() : "Unknown"
                    );
                })
                .toList();
    }*/


    @Transactional(readOnly = true)
    public List<RideSearchResponse> search(Long startCityId, Long endCityId, LocalDate date) {

        LocalDateTime from = date.atStartOfDay();
        LocalDateTime to = date.plusDays(1).atStartOfDay().minusNanos(1);

        System.out.println("====================================");
        System.out.println("SEARCH CALLED");
        System.out.println("startCityId = " + startCityId);
        System.out.println("endCityId = " + endCityId);
        System.out.println("date = " + date);
        System.out.println("from = " + from);
        System.out.println("to = " + to);

        List<Ride> rides =
                rideRepository.searchRides(
                        startCityId,
                        endCityId,
                        List.of(RideStatus.ACTIVE, RideStatus.FULL),
                        from,
                        to,
                        LocalDateTime.now()
                );

        System.out.println("RIDES FOUND = " + rides.size());

        for (Ride ride : rides) {
            System.out.println(
                    "RideId=" + ride.getRideId()
                            + ", Start=" + ride.getStartCity().getCityId()
                            + ", End=" + ride.getEndCity().getCityId()
                            + ", Status=" + ride.getRideStatus()
                            + ", Time=" + ride.getStartTime()
            );
        }

        System.out.println("====================================");

        return rides.stream()
                .map(ride -> {
                    Car car = carRepository.findById(ride.getCarId()).orElse(null);
                    System.out.println("========== RIDE DEBUG ==========");
                    System.out.println("Ride ID          : " + ride.getRideId());
                    System.out.println("Ride Car ID      : " + ride.getCarId());
                    System.out.println("Ride Available   : " + ride.getAvailableSeats());
                    System.out.println("Ride TotalSeats  : " + ride.getTotalSeats());

                    if (car != null) {
                        System.out.println("Car ID           : " + car.getCarId());
                        System.out.println("Car TotalSeats   : " + car.getTotalSeats());
                    } else {
                        System.out.println("Car NOT FOUND");
                    }
                    System.out.println("===============================");
                    User driver = userRepository.findById(ride.getDriverId()).orElse(null);

                    return new RideSearchResponse(
                            ride.getRideId(),
                            ride.getStartCity().getCityName(),
                            ride.getEndCity().getCityName(),
                            ride.getStartTime(),
                            ride.getRideStatus(),
                            ride.getAvailableSeats(),
                            ride.getTotalSeats(),
                            ride.getDriverId(),
                            ride.getDriverName() != null && !ride.getDriverName().isBlank()
                                    ? ride.getDriverName()
                                    : (driver != null ? driver.getFullName() : "Unknown Driver"),
                            ride.getPrice(),
                            ride.getVehicleName() !=null && !ride.getVehicleName().isBlank()
                                    ? ride.getVehicleName()
                                    : (car!= null ? car.getVehicleType(): "Unknown Vehicle")
                    );
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public RideDetailResponse getRide(Long rideId) {

        Ride ride = rideRepository.findById(rideId)
            .orElseThrow(() -> new IllegalArgumentException("Ride not found"));

        Car car = carRepository.findById(ride.getCarId()).orElse(null);

        User driver = userRepository.findById(ride.getDriverId()).orElse(null);
        List<Integer> bookedSeats = 
            bookingRepository
                .findByRideRideIdAndBookingStatusIn(
                    rideId,
                    List.of(
                        BookingStatus.PENDING,
                        BookingStatus.CONFIRMED
                    )                    
                )
                .stream()
                .map(Booking::getSeatNumber)
                .toList();
        return new RideDetailResponse(
                ride.getRideId(),
                ride.getStartCity().getCityName(),
                ride.getEndCity().getCityName(),
                ride.getStartTime(),
                ride.getRideStatus().name(),
                ride.getAvailableSeats(),
                ride.getDriverId(),
                ride.getDriverName() != null && !ride.getDriverName().isBlank()
                    ? ride.getDriverName()
                    : (driver != null ? driver.getFullName() : "Unknown Driver"),

                ride.getVehicleName() != null && !ride.getVehicleName().isBlank()
                    ? ride.getVehicleName()
                    : (car != null ? car.getVehicleType() : "Unknown Vehicle"),
                ride.getTotalSeats(),
                ride.getPrice(),
                bookedSeats

        );
    }

    @Transactional(readOnly = true)
    public List<CityResponse> getCities() {
        return cityRepository.findAll().stream()
                .map(c -> new CityResponse(c.getCityId(), c.getCityName()))
                .toList();
    }
}
