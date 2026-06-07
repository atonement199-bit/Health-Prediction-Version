<template>
  <section class="overview-shell">
    <div class="overview-hero glass-panel">
      <div class="hero-copy">
        <span class="eyebrow">Enterprise Health Index</span>
        <h1>硅基新材料设备健康总览</h1>
        <p>从旋转设备、冷冻机、空压机、泵群和管道壁厚中提炼关键风险，形成企业级健康度。</p>
      </div>
      <div class="hero-orbit">
        <div class="orbital-ring ring-a"></div>
        <div class="orbital-ring ring-b"></div>
        <div class="health-core">
          <strong>{{ summary.average }}</strong>
          <span>总体健康度</span>
        </div>
      </div>
    </div>

    <div class="kpi-grid">
      <div v-for="item in kpis" :key="item.label" class="kpi-card glass-panel">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
        <em>{{ item.caption }}</em>
      </div>
    </div>

    <div class="overview-grid">
      <div class="glass-panel module-map">
        <div class="panel-title">
          <span>关键域分布</span>
          <small>按风险和资产数量聚合</small>
        </div>
        <div class="domain-grid">
          <button
            v-for="domain in domains"
            :key="domain.key"
            class="domain-card"
            type="button"
            @click="emit('open-category', domain.key)"
          >
            <span class="domain-glow" :style="{ background: domain.color }"></span>
            <strong>{{ domain.name }}</strong>
            <em>{{ domain.count }} 台 / {{ domain.points }} 点</em>
            <b>{{ domain.health }}</b>
          </button>
        </div>
      </div>

      <div class="glass-panel">
        <div class="panel-title">
          <span>设备类型健康对比</span>
          <small>压缩机与冷冻机权重优先</small>
        </div>
        <ChartPanel :option="categoryOption" height="260px" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ChartPanel from './ChartPanel.vue'
import type { Asset } from '../types'
import { aggregateHealth, predictAsset, riskText } from '../services/healthModel'

const props = defineProps<{ assets: Asset[] }>()
const emit = defineEmits<{ 'open-category': [category: string] }>()

const summary = computed(() => aggregateHealth(props.assets))

const kpis = computed(() => [
  { label: '设备资产', value: '140', caption: 'Excel 设备清单汇总' },
  { label: '采集测点', value: '880', caption: '振动/温度/位移/键相' },
  { label: '新增传感器', value: '754', caption: '新增接入采集站' },
  { label: '管道域', value: '预留', caption: '管线/管段/测厚点' },
])

const domains = computed(() => {
  const config = [
    { key: 'compressor', name: '压缩机类', color: '#36d1ff' },
    { key: 'chiller', name: '冷冻机类', color: '#7c6cff' },
    { key: 'air', name: '空压机类', color: '#40f7c4' },
    { key: 'pump', name: '泵类', color: '#f5d66b' },
    { key: 'pipeline', name: '管道壁厚', color: '#ff5368' },
  ]
  return config.map((item) => {
    const list = props.assets.filter((asset) => asset.category === item.key)
    const avg = list.length
      ? Math.round(list.reduce((sum, asset) => sum + predictAsset(asset).health, 0) / list.length)
      : 0
    return {
      ...item,
      count: list.reduce((sum, asset) => sum + asset.count, 0),
      points: list.reduce((sum, asset) => sum + asset.pointCount, 0),
      health: avg ? `${avg} / ${riskText(predictAsset(list[0]).risk)}` : '待接入',
    }
  })
})

const categoryOption = computed(() => {
  const names = domains.value.map((item) => item.name)
  const health = domains.value.map((item) => Number.parseInt(item.health) || 60)
  return {
    backgroundColor: 'transparent',
    grid: { left: 36, right: 18, top: 28, bottom: 28 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: names,
      axisLabel: { color: '#b9dcff' },
      axisLine: { lineStyle: { color: '#2a6ea5' } },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      axisLabel: { color: '#b9dcff' },
      splitLine: { lineStyle: { color: 'rgba(111, 190, 255, 0.14)' } },
    },
    series: [
      {
        type: 'bar',
        data: health,
        barWidth: 24,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#56f1ff' },
              { offset: 1, color: '#2764ff' },
            ],
          },
          borderRadius: [6, 6, 0, 0],
        },
      },
    ],
  }
})
</script>
