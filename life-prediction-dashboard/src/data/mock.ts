import type { Asset, DeviceTreeNode, SensorKind, SensorPoint, TrendPoint } from '../types'

// 数据喂入说明：
// 当前文件承载前端演示数据。后续接芋道/RuoYi-Vue-Pro + Spring Boot + Java 后端时，
// 优先保持字段结构稳定，把这里的 mock 替换为 src/api/health.ts 的真实接口返回。
const sensorColor: Record<SensorKind, string> = {
  vibration: '#49b6ff',
  temperature: '#ff9f43',
  pressure: '#79f2ff',
  displacement: '#b58cff',
  keyphasor: '#f5d66b',
  wallThickness: '#40f7c4',
  corrosion: '#ff5368',
  flow: '#39d98a',
}

function sensor(
  id: string,
  name: string,
  part: string,
  kind: SensorKind,
  value: number,
  unit: string,
  limit: number,
  x: number,
  y: number,
): SensorPoint {
  const ratio = value / limit
  const risk = ratio > 1.2 ? 'danger' : ratio > 1 ? 'warning' : ratio > 0.82 ? 'watch' : 'healthy'
  return { id, name, part, kind, value, unit, limit, x, y, risk }
}

export const sensorKindMeta = {
  vibration: { name: '振动', color: sensorColor.vibration },
  temperature: { name: '温度', color: sensorColor.temperature },
  pressure: { name: '压力', color: sensorColor.pressure },
  displacement: { name: '位移', color: sensorColor.displacement },
  keyphasor: { name: '键相', color: sensorColor.keyphasor },
  wallThickness: { name: '壁厚', color: sensorColor.wallThickness },
  corrosion: { name: '腐蚀', color: sensorColor.corrosion },
  flow: { name: '流量', color: sensorColor.flow },
} as const

// 设备和管道资产主数据：左侧树、模型画布、右侧洞察、底部图表都从这里派生。
// 新增设备时建议先补 category / metrics / sensors，页面会自动归类和计算健康度。
export const assets: Asset[] = [
  {
    id: 'circulation-h2-compressor',
    name: '循环氢压缩机',
    code: '0501-C02B03',
    category: 'compressor',
    system: '冷氢化',
    structure: '立式往复式压缩机，4个气缸、2个缸体，主电机与压缩机双对象。',
    assetType: 'device',
    count: 10,
    pointCount: 120,
    reusedSensors: 0,
    newSensors: 120,
    keyphasorCount: 10,
    priority: 'high',
    modelType: 'reciprocating',
    modelPath: '/models/reciprocating-compressor.fbx',
    metrics: {
      vibration: 1.08,
      temperature: 67.32,
      pressure: 0.88,
      displacement: 0.61,
      runtimeHours: 2960,
      sensorCoverage: 0.96,
    },
    sensors: [
      sensor('s1', '主电机前轴承振动', '主电机前轴承', 'vibration', 0.67, 'm/s2', 1.2, 20, 57),
      sensor('s2', '主电机后轴承振动', '主电机后轴承', 'vibration', 0.49, 'm/s2', 1.2, 14, 68),
      sensor('s3', '十字头滑道振动', '十字头滑道', 'vibration', 1.08, 'm/s2', 1.1, 43, 46),
      sensor('s4', '曲轴箱壳体振动', '曲轴箱壳体', 'vibration', 0.61, 'mm/s', 0.9, 52, 38),
      sensor('s5', '缸盖温度', '缸盖', 'temperature', 67.32, '°C', 72, 72, 31),
      sensor('s6', '排气压力', '排气管路', 'pressure', 0.88, 'Bar', 1.05, 82, 44),
      sensor('s7', '键相信号', '曲轴端', 'keyphasor', 1, 'pulse', 1.2, 61, 52),
    ],
  },
  {
    id: 'makeup-h2-compressor',
    name: '补充氢压缩机',
    code: '0502-C01',
    category: 'compressor',
    system: '原料',
    structure: '立式往复式压缩机，4个气缸、2个缸体。',
    assetType: 'device',
    count: 3,
    pointCount: 36,
    reusedSensors: 0,
    newSensors: 36,
    keyphasorCount: 3,
    priority: 'high',
    modelType: 'reciprocating',
    modelPath: '/models/reciprocating-compressor.fbx',
    metrics: {
      vibration: 0.82,
      temperature: 58.4,
      pressure: 0.76,
      displacement: 0.44,
      runtimeHours: 2240,
      sensorCoverage: 0.92,
    },
    sensors: [
      sensor('s8', '主电机前轴承振动', '主电机前轴承', 'vibration', 0.58, 'm/s2', 1.2, 19, 57),
      sensor('s9', '十字头滑道振动', '十字头滑道', 'vibration', 0.82, 'm/s2', 1.1, 43, 46),
      sensor('s10', '缸盖温度', '缸盖', 'temperature', 58.4, '°C', 72, 73, 31),
      sensor('s11', '曲轴箱压力', '曲轴箱', 'pressure', 0.76, 'Bar', 1.05, 58, 40),
    ],
  },
  {
    id: 'hcl-compressor',
    name: '氯化氢压缩机',
    code: '0302-C05',
    category: 'compressor',
    system: '氯化氢',
    structure: '立式往复式压缩机，2个气缸、1个缸体。',
    assetType: 'device',
    count: 2,
    pointCount: 16,
    reusedSensors: 0,
    newSensors: 16,
    keyphasorCount: 2,
    priority: 'high',
    modelType: 'reciprocating',
    metrics: {
      vibration: 1.32,
      temperature: 73.2,
      pressure: 1.04,
      displacement: 0.74,
      runtimeHours: 3840,
      sensorCoverage: 0.86,
    },
    sensors: [
      sensor('s12', '十字头滑道振动', '十字头滑道', 'vibration', 1.32, 'm/s2', 1.1, 45, 46),
      sensor('s13', '缸盖温度', '缸盖', 'temperature', 73.2, '°C', 72, 74, 31),
      sensor('s14', '排气压力', '排气管路', 'pressure', 1.04, 'Bar', 1.05, 82, 44),
      sensor('s15', '曲轴端键相', '曲轴端', 'keyphasor', 1, 'pulse', 1.2, 61, 52),
    ],
  },
  {
    id: 'recycle-h2-compressor',
    name: '回收氢压缩机',
    code: '0601-C11',
    category: 'compressor',
    system: '还原车间',
    structure: '立式往复式压缩机，6个气缸、2个缸体。',
    assetType: 'device',
    count: 8,
    pointCount: 128,
    reusedSensors: 16,
    newSensors: 112,
    keyphasorCount: 8,
    priority: 'high',
    modelType: 'reciprocating',
    metrics: {
      vibration: 0.78,
      temperature: 61.8,
      pressure: 0.83,
      displacement: 0.52,
      runtimeHours: 3180,
      sensorCoverage: 0.98,
    },
    sensors: [
      sensor('s16', '十字头 1 振动', '十字头壳体', 'vibration', 0.78, 'm/s2', 1.1, 38, 42),
      sensor('s17', '曲轴箱壳体振动', '曲轴箱壳体', 'vibration', 0.52, 'mm/s', 0.9, 52, 38),
      sensor('s18', '缸盖温度', '缸盖', 'temperature', 61.8, '°C', 72, 75, 31),
      sensor('s19', '键相信号', '曲轴端', 'keyphasor', 1, 'pulse', 1.2, 61, 52),
    ],
  },
  {
    id: 'minus-70-chiller',
    name: '-70度冷冻机',
    code: '0710-R02',
    category: 'chiller',
    system: '冷冻站',
    structure: '双螺杆压缩机，主机滚动轴承，含位移与电涡流利旧测点。',
    assetType: 'device',
    count: 8,
    pointCount: 88,
    reusedSensors: 48,
    newSensors: 40,
    keyphasorCount: 0,
    priority: 'high',
    modelType: 'screw',
    modelPath: '/models/screw-chiller.fbx',
    metrics: {
      vibration: 0.91,
      temperature: 52.6,
      pressure: 0.68,
      displacement: 0.71,
      runtimeHours: 4120,
      sensorCoverage: 0.94,
    },
    sensors: [
      sensor('s20', '前轴承位移', '前轴承', 'displacement', 0.71, 'mm', 0.85, 31, 48),
      sensor('s21', '后轴承位移', '后轴承', 'displacement', 0.62, 'mm', 0.85, 64, 48),
      sensor('s22', '主机振动', '压缩机轴承座', 'vibration', 0.91, 'm/s2', 1.1, 48, 44),
      sensor('s23', '润滑油温度', '润滑系统', 'temperature', 52.6, '°C', 72, 74, 35),
    ],
  },
  {
    id: 'minus-45-chiller',
    name: '-45度冷冻机',
    code: '0501-C02B03A',
    category: 'chiller',
    system: '冷冻站',
    structure: '双螺杆压缩机，滑动承载径向力、滚动承载轴向力。',
    assetType: 'device',
    count: 6,
    pointCount: 42,
    reusedSensors: 24,
    newSensors: 18,
    keyphasorCount: 0,
    priority: 'high',
    modelType: 'screw',
    metrics: {
      vibration: 1.16,
      temperature: 64.5,
      pressure: 0.94,
      displacement: 0.86,
      runtimeHours: 4980,
      sensorCoverage: 0.91,
    },
    sensors: [
      sensor('s24', '前轴承 X 向振动', '前轴承', 'vibration', 1.16, 'm/s2', 1.1, 30, 48),
      sensor('s25', '后轴承位移', '后轴承', 'displacement', 0.86, 'mm', 0.85, 64, 48),
      sensor('s26', '油站温度', '润滑系统', 'temperature', 64.5, '°C', 72, 72, 35),
    ],
  },
  {
    id: 'air-compressor',
    name: '空压机',
    code: '0901-AIR',
    category: 'air',
    system: '辅助动力',
    structure: '离心式压缩机，三级压缩。',
    assetType: 'device',
    count: 7,
    pointCount: 28,
    reusedSensors: 0,
    newSensors: 28,
    keyphasorCount: 0,
    priority: 'medium',
    modelType: 'centrifugal',
    metrics: {
      vibration: 0.63,
      temperature: 49.8,
      pressure: 0.72,
      displacement: 0.24,
      runtimeHours: 1760,
      sensorCoverage: 0.88,
    },
    sensors: [
      sensor('s27', '一级压缩振动', '一级压缩段', 'vibration', 0.63, 'm/s2', 1.1, 32, 47),
      sensor('s28', '二级压缩温度', '二级压缩段', 'temperature', 49.8, '°C', 72, 51, 38),
      sensor('s29', '出口压力', '出口管路', 'pressure', 0.72, 'Bar', 1.05, 73, 44),
    ],
  },
  {
    id: 'circulation-water-pump',
    name: '循环水泵',
    code: 'CW-PUMP',
    category: 'pump',
    system: '循环水',
    structure: '双支撑泵，叶轮在两轴承之间，双吸离心泵。',
    assetType: 'device',
    count: 8,
    pointCount: 32,
    reusedSensors: 0,
    newSensors: 32,
    keyphasorCount: 0,
    priority: 'medium',
    modelType: 'pump',
    metrics: {
      vibration: 0.58,
      temperature: 42.4,
      pressure: 0.66,
      displacement: 0.18,
      runtimeHours: 2360,
      sensorCoverage: 0.84,
    },
    sensors: [
      sensor('s30', '电机前轴承振动', '电机前轴承', 'vibration', 0.58, 'm/s2', 1.1, 28, 50),
      sensor('s31', '泵后轴承振动', '泵后轴承', 'vibration', 0.46, 'm/s2', 1.1, 68, 50),
      sensor('s32', '泵壳温度', '泵壳', 'temperature', 42.4, '°C', 72, 51, 41),
    ],
  },
  {
    id: 'centrifugal-water-pump',
    name: '离心泵(水系统)',
    code: 'WATER-PUMP-GROUP',
    category: 'pump',
    system: '循环水',
    structure: '58台双吸离心泵、10台悬臂式小型离心泵。',
    assetType: 'device',
    count: 68,
    pointCount: 252,
    reusedSensors: 0,
    newSensors: 252,
    keyphasorCount: 0,
    priority: 'medium',
    modelType: 'pump',
    metrics: {
      vibration: 0.72,
      temperature: 45.2,
      pressure: 0.64,
      displacement: 0.2,
      runtimeHours: 2640,
      sensorCoverage: 0.8,
    },
    sensors: [
      sensor('s33', '泵群前轴承均值', '前轴承', 'vibration', 0.72, 'm/s2', 1.1, 31, 50),
      sensor('s34', '泵群后轴承均值', '后轴承', 'vibration', 0.55, 'm/s2', 1.1, 68, 50),
      sensor('s35', '泵群温度均值', '泵壳', 'temperature', 45.2, '°C', 72, 51, 41),
    ],
  },
  {
    id: 'hydrogen-pipeline',
    name: '氢气主管线',
    code: 'PIPE-H2-MAIN',
    category: 'pipeline',
    system: '管道壁厚预测',
    structure: '管道系统 -> 管线 -> 管段 -> 测厚点，预留后续批量导入。',
    assetType: 'pipeline',
    count: 1,
    pointCount: 48,
    reusedSensors: 0,
    newSensors: 48,
    keyphasorCount: 0,
    priority: 'high',
    modelType: 'pipeline',
    metrics: {
      vibration: 0.1,
      temperature: 45.8,
      pressure: 0.92,
      displacement: 0.05,
      wallThickness: 7.8,
      designThickness: 10,
      corrosionRate: 0.18,
      runtimeHours: 4200,
      sensorCoverage: 0.72,
    },
    sensors: [
      sensor('p1', '弯头 A 壁厚', '弯头 A', 'wallThickness', 7.8, 'mm', 8.2, 25, 37),
      sensor('p2', '三通 B 壁厚', '三通 B', 'wallThickness', 8.4, 'mm', 8.2, 48, 45),
      sensor('p3', '腐蚀速率', '低点排凝附近', 'corrosion', 0.18, 'mm/a', 0.16, 67, 54),
      sensor('p4', '管线压力', '主管线', 'pressure', 0.92, 'MPa', 1.1, 78, 41),
    ],
  },
]

// 左侧导航树预留为“系统 -> 设备类别 -> 设备实例 / 管线”的层级，
// 后续可直接替换为芋道后端 GET /health/device-tree 返回值。
export const deviceTree: DeviceTreeNode[] = [
  { id: 'overview', label: '健康总览', nodeType: 'overview' },
  {
    id: 'device-health',
    label: '设备健康管理',
    nodeType: 'category',
    children: [
      {
        id: 'compressor',
        label: '压缩机类',
        nodeType: 'category',
        category: 'compressor',
        children: assets
          .filter((item) => item.category === 'compressor')
          .map((item) => ({ id: item.id, label: item.name, nodeType: 'asset', assetId: item.id })),
      },
      {
        id: 'chiller',
        label: '冷冻机类',
        nodeType: 'category',
        category: 'chiller',
        children: assets
          .filter((item) => item.category === 'chiller')
          .map((item) => ({ id: item.id, label: item.name, nodeType: 'asset', assetId: item.id })),
      },
      {
        id: 'air',
        label: '空压机类',
        nodeType: 'category',
        category: 'air',
        children: assets
          .filter((item) => item.category === 'air')
          .map((item) => ({ id: item.id, label: item.name, nodeType: 'asset', assetId: item.id })),
      },
      {
        id: 'pump',
        label: '泵类',
        nodeType: 'category',
        category: 'pump',
        children: assets
          .filter((item) => item.category === 'pump')
          .map((item) => ({ id: item.id, label: item.name, nodeType: 'asset', assetId: item.id })),
      },
    ],
  },
  {
    id: 'pipeline-root',
    label: '管道壁厚预测',
    nodeType: 'pipeline',
    category: 'pipeline',
    children: [
      { id: 'hydrogen-pipeline', label: '氢气主管线', nodeType: 'asset', assetId: 'hydrogen-pipeline' },
      { id: 'hcl-pipeline-placeholder', label: '氯化氢管线组', nodeType: 'pipeline' },
      { id: 'cooling-water-pipeline-placeholder', label: '循环水管线组', nodeType: 'pipeline' },
      { id: 'refrigerant-pipeline-placeholder', label: '冷冻介质管线组', nodeType: 'pipeline' },
    ],
  },
  { id: 'models', label: '模型与算法管理', nodeType: 'models' },
  { id: 'gateway', label: '数据接入与网关', nodeType: 'gateway' },
]

export function getTrend(assetId: string): TrendPoint[] {
  const asset = assets.find((item) => item.id === assetId) || assets[0]
  return Array.from({ length: 12 }, (_, index) => {
    const drift = index - 6
    const wave = Math.sin(index / 1.7)
    return {
      date: `05-${String(index + 1).padStart(2, '0')}`,
      health: Math.max(32, Math.round(92 - asset.metrics.vibration * 9 - drift * 1.4 + wave * 2)),
      vibration: Number(Math.max(0.2, asset.metrics.vibration + wave * 0.12 + index * 0.015).toFixed(2)),
      temperature: Number(Math.max(30, asset.metrics.temperature + wave * 2 + index * 0.28).toFixed(1)),
      thickness: asset.metrics.wallThickness
        ? Number((asset.metrics.wallThickness - index * (asset.metrics.corrosionRate || 0.08) * 0.02).toFixed(2))
        : undefined,
    }
  })
}

export const pipelineSegments = [
  { id: 'seg-01', name: 'H2-主管 A 段', medium: '氢气', thickness: 7.8, design: 10, corrosion: 0.18, risk: 'warning' },
  { id: 'seg-02', name: 'HCL-弯头 B 段', medium: '氯化氢', thickness: 6.9, design: 9, corrosion: 0.22, risk: 'danger' },
  { id: 'seg-03', name: 'CW-循环水 C 段', medium: '循环水', thickness: 8.7, design: 10, corrosion: 0.1, risk: 'watch' },
  { id: 'seg-04', name: 'REF-冷冻介质 D 段', medium: '冷冻介质', thickness: 9.1, design: 10, corrosion: 0.06, risk: 'healthy' },
]

export const gatewayStats = {
  explosiveAccelerometers: 342,
  normalAccelerometers: 412,
  keyphasors: 27,
  gateways: 109,
  centerServers: 1,
  totalPoints: 880,
  reusedSensors: 126,
  newSensors: 754,
}
