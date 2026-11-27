package br.com.portolog.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public record VehicleRequest(@NotBlank String plate, @NotBlank String name, @NotBlank String type,
    @NotBlank String status, @NotBlank String driver, @PositiveOrZero int mileage,
    @PositiveOrZero int nextServiceMileage, double latitude, double longitude) {}