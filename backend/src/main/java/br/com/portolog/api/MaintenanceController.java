package br.com.portolog.api;

import br.com.portolog.domain.Maintenance;
import br.com.portolog.repository.MaintenanceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/maintenances")
public class MaintenanceController {
    private final MaintenanceRepository repository;
    public MaintenanceController(MaintenanceRepository repository) { this.repository = repository; }
    @GetMapping public List<Maintenance> list() { return repository.findAll(); }
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR')")
    public Maintenance updateStatus(@PathVariable Long id, @RequestBody LoadingWindowController.StatusRequest request) {
        Maintenance maintenance = repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        maintenance.updateStatus(request.status());
        return repository.save(maintenance);
    }
}