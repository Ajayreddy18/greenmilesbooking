package com.greenmiles.backend.driver;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByDriverIdAndPassword(Long driverId, String password);
    
    boolean existsByPhone(String phone);
    boolean existsByLicenseNumber(String licenseNumber);
}
