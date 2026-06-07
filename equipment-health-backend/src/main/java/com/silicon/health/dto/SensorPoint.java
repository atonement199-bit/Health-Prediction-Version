package com.silicon.health.dto;

public record SensorPoint(
        String id,
        String name,
        String part,
        String kind,
        double value,
        String unit,
        double limitValue,
        double x,
        double y,
        String risk) {
}
