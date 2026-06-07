package com.silicon.health.dto;

public record Metrics(
        double vibration,
        double temperature,
        double pressure,
        double displacement,
        Double wallThickness,
        Double designThickness,
        Double corrosionRate,
        int runtimeHours,
        double sensorCoverage) {
}
