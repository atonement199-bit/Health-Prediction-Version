package com.silicon.health.dto;

import java.util.Map;

public record CanvasLayoutRequest(
        String pageCode,
        String assetId,
        Map<String, Object> layoutJson) {
}
