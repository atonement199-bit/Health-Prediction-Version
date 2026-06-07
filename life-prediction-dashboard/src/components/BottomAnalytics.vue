<template>
  <section class="bottom-analytics">
    <div class="glass-panel analytics-card">
      <div class="panel-title">
        <span>{{ asset ? '寿命趋势' : '总体健康趋势' }}</span>
        <small>规则模型模拟</small>
      </div>
      <ChartPanel :option="trendOption" height="210px" />
    </div>
    <div class="glass-panel analytics-card">
      <div class="panel-title">
        <span>风险贡献</span>
        <small>振动、温度、位移、壁厚</small>
      </div>
      <ChartPanel :option="contributionOption" height="210px" />
    </div>
    <div class="glass-panel analytics-card">
      <div class="panel-title">
        <span>接入规模</span>
        <small>设备与传感器部署</small>
      </div>
      <ChartPanel :option="gatewayOption" height="210px" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ChartPanel from './ChartPanel.vue'
import type { Asset } from '../types'
import { assets as allAssets, gatewayStats, getTrend } from '../data/mock'
import { predictAsset } from '../services/healthModel'

const props = defineProps<{
  asset?: Asset
  assets: Asset[]
}>()

const current = computed(() => props.asset || props.assets[0] || allAssets[0])
const trend = computed(() => getTrend(current.value.id))
const prediction = computed(() => predictAsset(current.value))

const axisStyle = {
  axisLabel: { color: '#b9dcff' },
  axisLine: { lineStyle: { color: '#2a6ea5' } },
  splitLine: { lineStyle: { color: 'rgba(111, 190, 255, 0.14)' } },
}

const trendOption = computed(() => ({
  backgroundColor: 'transparent',
  tooltip: { trigger: 'axis' },
  legend: { textStyle: { color: '#b9dcff' }, top: 0 },
  grid: { left: 38, right: 18, top: 34, bottom: 26 },
  xAxis: { type: 'category', data: trend.value.map((item) => item.date), ...axisStyle },
  yAxis: { type: 'value', ...axisStyle },
  series: [
    { name: '健康度', type: 'line', smooth: true, data: trend.value.map((item) => item.health), color: '#40f7c4' },
    { name: '振动', type: 'line', smooth: true, data: trend.value.map((item) => item.vibration * 40), color: '#49b6ff' },
    { name: '温度', type: 'line', smooth: true, data: trend.value.map((item) => item.temperature), color: '#ff9f43' },
  ],
}))

const contributionOption = computed(() => ({
  backgroundColor: 'transparent',
  tooltip: { trigger: 'item' },
  series: [
    {
      type: 'pie',
      radius: ['48%', '72%'],
      center: ['50%', '54%'],
      label: { color: '#d7ecff' },
      data:
        prediction.value.contributors.length > 0
          ? prediction.value.contributors
          : [
              { name: '振动', value: 22 },
              { name: '温度', value: 18 },
              { name: '运行时长', value: 15 },
            ],
      color: ['#49b6ff', '#ff9f43', '#b58cff', '#f5d66b', '#ff5368'],
    },
  ],
}))

const gatewayOption = computed(() => ({
  backgroundColor: 'transparent',
  tooltip: { trigger: 'axis' },
  grid: { left: 44, right: 16, top: 18, bottom: 28 },
  xAxis: {
    type: 'category',
    data: ['防爆', '非防爆', '键相', '网关', '新增'],
    axisLabel: { color: '#b9dcff' },
    axisLine: { lineStyle: { color: '#2a6ea5' } },
  },
  yAxis: { type: 'value', ...axisStyle },
  series: [
    {
      type: 'bar',
      data: [
        gatewayStats.explosiveAccelerometers,
        gatewayStats.normalAccelerometers,
        gatewayStats.keyphasors,
        gatewayStats.gateways,
        gatewayStats.newSensors,
      ],
      barWidth: 18,
      itemStyle: {
        borderRadius: [6, 6, 0, 0],
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#78f1ff' },
            { offset: 1, color: '#3158ff' },
          ],
        },
      },
    },
  ],
}))
</script>
