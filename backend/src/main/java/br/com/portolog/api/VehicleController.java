package br.com.portolog.api;

import br.com.portolog.domain.Vehicle;
import br.com.portolog.repository.VehicleRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {
    private final VehicleRepository repository;
    public VehicleController(VehicleRepository repository) { this.repository = repository; }
    @GetMapping public List<Vehicle> list() { return repository.findAll(); }
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR')")
    @ResponseStatus(HttpStatus.CREATED)
    public Vehicle create(@Valid @RequestBody VehicleRequest request) {
        if (repository.findByPlateIgnoreCase(request.plate()).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT, "Placa já cadastrada");
        return repository.save(new Vehicle(request.plate().toUpperCase(), request.name(), request.type(), request.status(), request.driver(), request.mileage(), request.nextServiceMileage(), request.latitude(), request.longitude()));
    }
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR')")
    public Vehicle update(@PathVariable Long id, @Valid @RequestBody VehicleRequest request) {
        Vehicle vehicle = repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        vehicle.update(request.name(), request.type(), request.status(), request.driver(), request.mileage(), request.nextServiceMileage(), request.latitude(), request.longitude());
        return repository.save(vehicle);
    }
    @PatchMapping("/{id}/location")
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR','MOTORISTA')")
    public Vehicle updateLocation(@PathVariable Long id, @Valid @RequestBody LocationRequest request) {
        Vehicle vehicle = repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        vehicle.update(vehicle.getName(), vehicle.getType(), vehicle.getStatus(), vehicle.getDriver(), vehicle.getMileage(), vehicle.getNextServiceMileage(), request.latitude(), request.longitude());
        return repository.save(vehicle);
    }
}