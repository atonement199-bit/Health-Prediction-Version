import { assets, deviceTree, getTrend, pipelineSegments } from '../data/mock'
import { aggregateHealth, predictAsset } from '../services/healthModel'

// 前端接口适配层：
// 原型阶段返回本地 mock；接芋道/Spring Boot + Java 后端时，
// 保留这些函数名，把 Promise.resolve(...) 替换为 request.get/post 即可。
export function getHealthOverview() {
  return Promise.resolve({
    ...aggregateHealth(assets),
    totalAssets: 140,
    totalPoints: 880,
    newSensors: 754,
    reusedSensors: 126,
  })
}

export function getDeviceTree() {
  return Promise.resolve(deviceTree)
}

export function getDevice(assetId: string) {
  return Promise.resolve(assets.find((item) => item.id === assetId))
}

export function getDevicePrediction(assetId: string) {
  const asset = assets.find((item) => item.id === assetId)
  return Promise.resolve(asset ? predictAsset(asset) : undefined)
}

export function getDeviceSensors(assetId: string) {
  const asset = assets.find((item) => item.id === assetId)
  return Promise.resolve(asset?.sensors || [])
}

export function getPipelineThickness(pipelineId: string) {
  return Promise.resolve({
    pipelineId,
    segments: pipelineSegments,
    trend: getTrend('hydrogen-pipeline'),
  })
}

export function saveCanvasLayout(layoutJson: unknown) {
  localStorage.setItem('hm-canvas-layout-api', JSON.stringify(layoutJson))
  return Promise.resolve({ ok: true })
}

export function getModelAsset(assetId: string) {
  const asset = assets.find((item) => item.id === assetId)
  return Promise.resolve({
    assetId,
    modelType: asset?.modelType,
    modelPath: asset?.modelPath || `/models/${asset?.modelType || 'reserved'}.fbx`,
    sensorCoordinateMode: 'percent-overlay-now-xyz-later',
  })
}
