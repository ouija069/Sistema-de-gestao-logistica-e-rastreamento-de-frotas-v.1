package br.com.portolog.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

@Entity
@Table(name = "loading_windows")
public class LoadingWindow {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank private String vehicle;
    @NotBlank private String operation;
    @NotBlank private String location;
    @NotBlank private String status;
    private LocalDateTime scheduledAt;
    private int durationMinutes;

    protected LoadingWindow() {}
    public LoadingWindow(String vehicle, String operation, String location, String status, LocalDateTime scheduledAt, int durationMinutes) {
        this.vehicle = vehicle; this.operation = operation; this.location = location; this.status = status;
        this.scheduledAt = scheduledAt; this.durationMinutes = durationMinutes;
    }
    public Long getId() { return id; }
    public String getVehicle() { return vehicle; }
    public String getOperation() { return operation; }
    public String getLocation() { return location; }
    public String getStatus() { return status; }
    public LocalDateTime getScheduledAt() { return scheduledAt; }
    public int getDurationMinutes() { return durationMinutes; }
    public void updateStatus(String status) { this.status = status; }
}