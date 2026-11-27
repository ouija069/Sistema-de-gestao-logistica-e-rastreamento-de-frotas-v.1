package br.com.portolog.api;

import br.com.portolog.domain.LoadingWindow;
import br.com.portolog.repository.LoadingWindowRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/windows")
public class LoadingWindowController {
    private final LoadingWindowRepository repository;
    public LoadingWindowController(LoadingWindowRepository repository) { this.repository = repository; }
    @GetMapping public List<LoadingWindow> list() { return repository.findAll(); }
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR')")
    @ResponseStatus(HttpStatus.CREATED)
    public LoadingWindow create(@Valid @RequestBody LoadingWindowRequest request) {
        return repository.save(new LoadingWindow(request.vehicle(), request.operation(), request.location(), request.status(), request.scheduledAt(), request.durationMinutes()));
    }
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR','MOTORISTA')")
    public LoadingWindow updateStatus(@PathVariable Long id, @RequestBody StatusRequest request) {
        if (!List.of("Agendada", "Em operação", "Concluída", "Atrasada", "Cancelada").contains(request.status())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status inválido");
        LoadingWindow window = repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        window.updateStatus(request.status());
        return repository.save(window);
    }
    public record StatusRequest(String status) {}
}