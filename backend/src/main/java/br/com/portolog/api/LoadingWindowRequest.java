package br.com.portolog.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import java.time.LocalDateTime;

public record LoadingWindowRequest(@NotBlank String vehicle, @NotBlank String operation,
    @NotBlank String location, @NotBlank String status, LocalDateTime scheduledAt,
    @Positive int durationMinutes) {}