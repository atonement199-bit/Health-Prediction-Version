export type RiskLevel = 'healthy' | 'watch' | 'warning' | 'danger'

export type SensorKind =
  | 'vibration'
  | 'temperature'
  | 'pressure'
  | 'displacement'
  | 'keyphasor'
  | 'wallThickness'
  | 'corrosion'
  | 'flow'

export interface SensorPoint {
  id: string
  name: string
  part: string
  kind: SensorKind
  value: number
  unit: string
  limit: number
  x: number
  y: number
  z?: number
  risk: RiskLevel
}

export interface AssetMetrics {
  vibration: number
  temperature: number
  pressure: number
  displacement: number
  wallThickness?: number
  designThickness?: number
  corrosionRate?: number
  runtimeHours: number
  sensorCoverage: number
}

export interface Asset {
  id: string
  name: string
  code: string
  category: string
  system: string
  structure: string
  assetType: 'device' | 'pipeline'
  count: number
  pointCount: number
  reusedSensors: number
  newSensors: number
  keyphasorCount: number
  priority: 'high' | 'medium' | 'reserved'
  modelType: 'reciprocating' | 'screw' | 'centrifugal' | 'pump' | 'pipeline'
  modelPath?: string
  metrics: AssetMetrics
  sensors: SensorPoint[]
}

export interface PredictionResult {
  assetId: string
  health: number
  remainingDays: number
  risk: RiskLevel
  advice: string
  contributors: Array<{ name: string; value: number }>
}

export interface DeviceTreeNode {
  id: string
  label: string
  nodeType: 'overview' | 'category' | 'asset' | 'pipeline' | 'models' | 'gateway'
  category?: string
  assetId?: string
  children?: DeviceTreeNode[]
}

export interface TrendPoint {
  date: string
  health: number
  vibration: number
  temperature: number
  thickness?: number
}

export interface CanvasWidget {
  id: string
  type: 'model' | 'chart' | 'video' | 'alarm' | 'table' | 'metric'
  title: string
  x: number
  y: number
  w: number
  h: number
}
