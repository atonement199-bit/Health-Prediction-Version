package com.silicon.health.dto;

import java.util.List;

public record AssetDetail(
        String id,
        String name,
        String code,
        String category,
        String system,
        String assetType,
        String structure,
        int count,
        int pointCount,
        int reusedSensors,
        int newSensors,
        int keyphasorCount,
        String modelType,
        String modelPath,
        Metrics metrics,
        List<SensorPoint> sensors) {
}
