package com.silicon.health.dto;

import java.util.List;
import java.util.Map;

public record HealthOverview(
        int totalAssets,
        int totalPoints,
        int newSensors,
        int reusedSensors,
        int averageHealth,
        Map<String, Integer> riskCount,
        List<PredictionResult> predictions) {
}
