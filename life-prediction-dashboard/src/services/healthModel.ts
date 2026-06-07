import type { Asset, PredictionResult, RiskLevel } from '../types'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function riskFromHealth(health: number): RiskLevel {
  if (health >= 82) return 'healthy'
  if (health >= 68) return 'watch'
  if (health >= 50) return 'warning'
  return 'danger'
}

export function riskText(risk: RiskLevel) {
  const map: Record<RiskLevel, string> = {
    healthy: '健康',
    watch: '关注',
    warning: '预警',
    danger: '危险',
  }
  return map[risk]
}

export function riskColor(risk: RiskLevel) {
  const map: Record<RiskLevel, string> = {
    healthy: '#40f7c4',
    watch: '#f5d66b',
    warning: '#ff9f43',
    danger: '#ff5368',
  }
  return map[risk]
}

export function predictAsset(asset: Asset): PredictionResult {
  // 规则模型 v1：
  // 用于前端先跑通“数据预警 -> 健康度分析 -> 寿命预测”的展示链路。
  // 后续可由芋道后端返回模型结果，或把这里的权重迁移到 Java Service。
  const { metrics } = asset
  const vibrationPenalty = clamp((metrics.vibration - 0.6) * 16, 0, 30)
  const temperaturePenalty = clamp((metrics.temperature - 45) * 0.55, 0, 22)
  const pressurePenalty = clamp(Math.abs(metrics.pressure - 0.7) * 14, 0, 14)
  const displacementPenalty = clamp(metrics.displacement * 10, 0, 15)
  const runtimePenalty = clamp(metrics.runtimeHours / 1800, 0, 16)
  const coverageBonus = clamp(metrics.sensorCoverage * 8, 0, 8)

  let thicknessPenalty = 0
  if (asset.assetType === 'pipeline' && metrics.wallThickness && metrics.designThickness) {
    const lossRatio = 1 - metrics.wallThickness / metrics.designThickness
    const corrosionPenalty = clamp((metrics.corrosionRate || 0) * 14, 0, 18)
    thicknessPenalty = clamp(lossRatio * 52, 0, 30) + corrosionPenalty
  }

  const health = Math.round(
    clamp(
      98 -
        vibrationPenalty -
        temperaturePenalty -
        pressurePenalty -
        displacementPenalty -
        runtimePenalty -
        thicknessPenalty +
        coverageBonus,
      20,
      99,
    ),
  )

  const risk = riskFromHealth(health)
  const remainingDays = Math.round(
    clamp(
      health * (asset.assetType === 'pipeline' ? 18 : 13) -
        metrics.runtimeHours / 80 -
        (metrics.corrosionRate || 0) * 45,
      30,
      1800,
    ),
  )

  const adviceByRisk: Record<RiskLevel, string> = {
    healthy: '运行平稳，保持当前巡检周期并持续采集趋势数据。',
    watch: '建议复核重点测点，观察连续三天趋势变化。',
    warning: '建议安排计划检修，优先核查轴承、十字头、曲轴箱或壁厚薄弱段。',
    danger: '建议立即复测并评估降载或停机检修，避免故障扩大。',
  }

  return {
    assetId: asset.id,
    health,
    remainingDays,
    risk,
    advice: adviceByRisk[risk],
    contributors: [
      { name: '振动', value: Math.round(vibrationPenalty) },
      { name: '温度', value: Math.round(temperaturePenalty) },
      { name: '压力', value: Math.round(pressurePenalty) },
      { name: '位移', value: Math.round(displacementPenalty) },
      { name: '运行时长', value: Math.round(runtimePenalty) },
      { name: '壁厚腐蚀', value: Math.round(thicknessPenalty) },
    ].filter((item) => item.value > 0),
  }
}

export function aggregateHealth(assets: Asset[]) {
  const predictions = assets.map(predictAsset)
  const average = Math.round(predictions.reduce((sum, item) => sum + item.health, 0) / predictions.length)
  const riskCount = predictions.reduce<Record<RiskLevel, number>>(
    (acc, item) => {
      acc[item.risk] += 1
      return acc
    },
    { healthy: 0, watch: 0, warning: 0, danger: 0 },
  )
  return { average, riskCount, predictions }
}
