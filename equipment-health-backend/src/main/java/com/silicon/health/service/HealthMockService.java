package com.silicon.health.service;

import com.silicon.health.dto.AssetDetail;
import com.silicon.health.dto.CanvasLayoutRequest;
import com.silicon.health.dto.HealthOverview;
import com.silicon.health.dto.Metrics;
import com.silicon.health.dto.PredictionResult;
import com.silicon.health.dto.RiskContributor;
import com.silicon.health.dto.SensorPoint;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class HealthMockService {

    private final List<AssetDetail> assets = buildAssets();

    public HealthOverview getOverview() {
        List<PredictionResult> predictions = assets.stream().map(item -> predict(item.id())).toList();
        int average = (int) Math.round(predictions.stream().mapToInt(PredictionResult::health).average().orElse(0));
        Map<String, Integer> riskCount = new LinkedHashMap<>();
        riskCount.put("healthy", 0);
        riskCount.put("watch", 0);
        riskCount.put("warning", 0);
        riskCount.put("danger", 0);
        predictions.forEach(item -> riskCount.computeIfPresent(item.risk(), (key, value) -> value + 1));
        return new HealthOverview(140, 880, 754, 126, average, riskCount, predictions);
    }

    public List<Map<String, Object>> getDeviceTree() {
        return List.of(
                node("overview", "健康总览", "overview"),
                node("compressor", "压缩机类", "category"),
                node("chiller", "冷冻机类", "category"),
                node("air", "空压机类", "category"),
                node("pump", "泵类", "category"),
                node("pipeline", "管道壁厚预测", "pipeline"),
                node("models", "模型与算法管理", "models"),
                node("gateway", "数据接入与网关", "gateway"));
    }

    public AssetDetail getDevice(String id) {
        return assets.stream()
                .filter(item -> item.id().equals(id))
                .findFirst()
                .orElse(assets.get(0));
    }

    public List<SensorPoint> getSensors(String id) {
        return getDevice(id).sensors();
    }

    public PredictionResult predict(String id) {
        AssetDetail asset = getDevice(id);
        Metrics metrics = asset.metrics();
        int vibrationPenalty = clampToInt((metrics.vibration() - 0.6) * 16, 0, 30);
        int temperaturePenalty = clampToInt((metrics.temperature() - 45) * 0.55, 0, 22);
        int pressurePenalty = clampToInt(Math.abs(metrics.pressure() - 0.7) * 14, 0, 14);
        int displacementPenalty = clampToInt(metrics.displacement() * 10, 0, 15);
        int runtimePenalty = clampToInt(metrics.runtimeHours() / 1800.0, 0, 16);
        int thicknessPenalty = 0;
        if ("pipeline".equals(asset.assetType()) && metrics.wallThickness() != null && metrics.designThickness() != null) {
            double lossRatio = 1 - metrics.wallThickness() / metrics.designThickness();
            thicknessPenalty = clampToInt(lossRatio * 52 + safe(metrics.corrosionRate()) * 14, 0, 40);
        }
        int health = clampToInt(
                98 - vibrationPenalty - temperaturePenalty - pressurePenalty - displacementPenalty - runtimePenalty
                        - thicknessPenalty + metrics.sensorCoverage() * 8,
                20,
                99);
        String risk = riskFromHealth(health);
        int remainingDays = clampToInt(health * ("pipeline".equals(asset.assetType()) ? 18 : 13)
                - metrics.runtimeHours() / 80.0 - safe(metrics.corrosionRate()) * 45, 30, 1800);
        return new PredictionResult(
                asset.id(),
                health,
                remainingDays,
                risk,
                advice(risk),
                List.of(
                        new RiskContributor("振动", vibrationPenalty),
                        new RiskContributor("温度", temperaturePenalty),
                        new RiskContributor("压力", pressurePenalty),
                        new RiskContributor("位移", displacementPenalty),
                        new RiskContributor("运行时长", runtimePenalty),
                        new RiskContributor("壁厚腐蚀", thicknessPenalty)));
    }

    public Map<String, Object> getPipelineThickness(String id) {
        return Map.of(
                "pipelineId", id,
                "segments", List.of(
                        Map.of("name", "H2-主管 A 段", "medium", "氢气", "thickness", 7.8, "design", 10, "risk", "warning"),
                        Map.of("name", "HCL-弯头 B 段", "medium", "氯化氢", "thickness", 6.9, "design", 9, "risk", "danger"),
                        Map.of("name", "CW-循环水 C 段", "medium", "循环水", "thickness", 8.7, "design", 10, "risk", "watch")));
    }

    public Map<String, Object> saveLayout(CanvasLayoutRequest request) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("ok", true);
        result.put("pageCode", request.pageCode());
        result.put("assetId", request.assetId());
        return result;
    }

    public Map<String, Object> getModel(String id) {
        AssetDetail asset = getDevice(id);
        return Map.of(
                "assetId", id,
                "modelType", asset.modelType(),
                "modelPath", asset.modelPath(),
                "sensorCoordinateMode", "percent-overlay-now-xyz-later");
    }

    private Map<String, Object> node(String id, String label, String nodeType) {
        Map<String, Object> node = new LinkedHashMap<>();
        node.put("id", id);
        node.put("label", label);
        node.put("nodeType", nodeType);
        return node;
    }

    private List<AssetDetail> buildAssets() {
        List<AssetDetail> list = new ArrayList<>();
        list.add(new AssetDetail(
                "circulation-h2-compressor",
                "循环氢压缩机",
                "0501-C02B03",
                "compressor",
                "冷氢化",
                "device",
                "立式往复式压缩机，4个气缸、2个缸体。",
                10,
                120,
                0,
                120,
                10,
                "reciprocating",
                "/models/reciprocating-compressor.fbx",
                new Metrics(1.08, 67.32, 0.88, 0.61, null, null, null, 2960, 0.96),
                List.of(
                        sensor("s1", "主电机前轴承振动", "主电机前轴承", "vibration", 0.67, "m/s2", 1.2, 20, 57),
                        sensor("s2", "十字头滑道振动", "十字头滑道", "vibration", 1.08, "m/s2", 1.1, 43, 46),
                        sensor("s3", "缸盖温度", "缸盖", "temperature", 67.32, "°C", 72, 72, 31))));
        list.add(new AssetDetail(
                "minus-70-chiller",
                "-70度冷冻机",
                "0710-R02",
                "chiller",
                "冷冻站",
                "device",
                "双螺杆压缩机，含位移与电涡流利旧测点。",
                8,
                88,
                48,
                40,
                0,
                "screw",
                "/models/screw-chiller.fbx",
                new Metrics(0.91, 52.6, 0.68, 0.71, null, null, null, 4120, 0.94),
                List.of(
                        sensor("s20", "前轴承位移", "前轴承", "displacement", 0.71, "mm", 0.85, 31, 48),
                        sensor("s21", "主机振动", "压缩机轴承座", "vibration", 0.91, "m/s2", 1.1, 48, 44))));
        list.add(new AssetDetail(
                "hydrogen-pipeline",
                "氢气主管线",
                "PIPE-H2-MAIN",
                "pipeline",
                "管道壁厚预测",
                "pipeline",
                "管道系统 -> 管线 -> 管段 -> 测厚点，预留后续批量导入。",
                1,
                48,
                0,
                48,
                0,
                "pipeline",
                "/models/pipeline.fbx",
                new Metrics(0.1, 45.8, 0.92, 0.05, 7.8, 10.0, 0.18, 4200, 0.72),
                List.of(
                        sensor("p1", "弯头 A 壁厚", "弯头 A", "wallThickness", 7.8, "mm", 8.2, 25, 37),
                        sensor("p2", "腐蚀速率", "低点排凝附近", "corrosion", 0.18, "mm/a", 0.16, 67, 54))));
        return list;
    }

    private SensorPoint sensor(
            String id,
            String name,
            String part,
            String kind,
            double value,
            String unit,
            double limit,
            double x,
            double y) {
        double ratio = value / limit;
        String risk = ratio > 1.2 ? "danger" : ratio > 1 ? "warning" : ratio > 0.82 ? "watch" : "healthy";
        return new SensorPoint(id, name, part, kind, value, unit, limit, x, y, risk);
    }

    private int clampToInt(double value, int min, int max) {
        return (int) Math.round(Math.min(max, Math.max(min, value)));
    }

    private double safe(Double value) {
        return value == null ? 0 : value;
    }

    private String riskFromHealth(int health) {
        if (health >= 82) {
            return "healthy";
        }
        if (health >= 68) {
            return "watch";
        }
        if (health >= 50) {
            return "warning";
        }
        return "danger";
    }

    private String advice(String risk) {
        return switch (risk) {
            case "healthy" -> "运行平稳，保持当前巡检周期并持续采集趋势数据。";
            case "watch" -> "建议复核重点测点，观察连续三天趋势变化。";
            case "warning" -> "建议安排计划检修，优先核查轴承、十字头、曲轴箱或壁厚薄弱段。";
            default -> "建议立即复测并评估降载或停机检修，避免故障扩大。";
        };
    }
}
