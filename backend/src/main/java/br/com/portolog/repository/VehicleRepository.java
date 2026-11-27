package br.com.portolog.repository;

import br.com.portolog.domain.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    Optional<Vehicle> findByPlateIgnoreCase(String plate);
}