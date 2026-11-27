package br.com.portolog.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

@Entity
@Table(name = "maintenances")
public class Maintenance {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank private String vehicle;
    @NotBlank private String service;
    @NotBlank private String status;
    private LocalDate dueDate;
    private int dueMileage;

    protected Maintenance() {}
    public Maintenance(String vehicle, String service, String status, LocalDate dueDate, int dueMileage) {
        this.vehicle = vehicle; this.service = service; this.status = status; this.dueDate = dueDate; this.dueMileage = dueMileage;
    }
    public Long getId() { return id; }
    public String getVehicle() { return vehicle; }
    public String getService() { return service; }
    public String getStatus() { return status; }
    public LocalDate getDueDate() { return dueDate; }
    public int getDueMileage() { return dueMileage; }
    public void updateStatus(String status) { this.status = status; }
}