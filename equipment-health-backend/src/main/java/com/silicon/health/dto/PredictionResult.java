package com.silicon.health.dto;

import java.util.List;

public record PredictionResult(
        String assetId,
        int health,
        int remainingDays,
        String risk,
        String advice,
        List<RiskContributor> contributors) {
}
