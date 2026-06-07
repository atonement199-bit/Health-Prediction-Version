package com.silicon.health.controller;

import com.silicon.health.dto.AssetDetail;
import com.silicon.health.dto.CanvasLayoutRequest;
import com.silicon.health.dto.HealthOverview;
import com.silicon.health.dto.PredictionResult;
import com.silicon.health.dto.SensorPoint;
import com.silicon.health.service.HealthMockService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/health")
public class HealthController {

    private final HealthMockService healthMockService;

    public HealthController(HealthMockService healthMockService) {
        this.healthMockService = healthMockService;
    }

    @GetMapping("/overview")
    public HealthOverview overview() {
        return healthMockService.getOverview();
    }

    @GetMapping("/device-tree")
    public List<Map<String, Object>> deviceTree() {
        return healthMockService.getDeviceTree();
    }

    @GetMapping("/devices/{id}")
    public AssetDetail device(@PathVariable String id) {
        return healthMockService.getDevice(id);
    }

    @GetMapping("/devices/{id}/prediction")
    public PredictionResult prediction(@PathVariable String id) {
        return healthMockService.predict(id);
    }

    @GetMapping("/devices/{id}/sensors")
    public List<SensorPoint> sensors(@PathVariable String id) {
        return healthMockService.getSensors(id);
    }

    @GetMapping("/pipelines/{id}/thickness")
    public Map<String, Object> pipelineThickness(@PathVariable String id) {
        return healthMockService.getPipelineThickness(id);
    }

    @PostMapping("/layouts")
    public Map<String, Object> saveLayout(@RequestBody CanvasLayoutRequest request) {
        return healthMockService.saveLayout(request);
    }

    @GetMapping("/models/{id}")
    public Map<String, Object> model(@PathVariable String id) {
        return healthMockService.getModel(id);
    }
}
