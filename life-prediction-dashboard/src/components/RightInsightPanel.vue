<template>
  <aside class="right-panel glass-panel">
    <div class="panel-title">
      <span>{{ asset ? '对象洞察' : '企业洞察' }}</span>
      <small>{{ asset?.code || 'Health Command Center' }}</small>
    </div>

    <template v-if="asset">
      <div class="health-score" :style="{ '--risk-color': riskColor(prediction.risk) }">
        <div>
          <strong>{{ prediction.health }}</strong>
          <span>健康度</span>
        </div>
        <el-progress type="dashboard" :percentage="prediction.health" :color="riskColor(prediction.risk)" :width="96" />
      </div>

      <div class="insight-list">
        <div>
          <span>剩余寿命</span>
          <strong>{{ prediction.remainingDays }} 天</strong>
        </div>
        <div>
          <span>采集测点</span>
          <strong>{{ asset.pointCount }} 点</strong>
        </div>
        <div>
          <span>新增/利旧</span>
          <strong>{{ asset.newSensors }} / {{ asset.reusedSensors }}</strong>
        </div>
        <div>
          <span>键相测点</span>
          <strong>{{ asset.keyphasorCount }}</strong>
        </div>
      </div>

      <div class="advice-box">
        <span>维护建议</span>
        <p>{{ prediction.advice }}</p>
      </div>
    </template>

    <template v-else>
      <div class="enterprise-score">
        <strong>{{ summary.average }}</strong>
        <span>企业总体健康度</span>
      </div>
      <div class="risk-grid">
        <div v-for="item in riskItems" :key="item.label">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </div>
      </div>
    </template>

    <div class="video-frame">
      <div class="video-grid"></div>
      <strong>现场视频 Frame</strong>
      <span>预留 RTSP / WebRTC / iframe 接入位</span>
    </div>

    <div class="alarm-panel">
      <div class="panel-title compact">
        <span>实时预警</span>
        <small>模型输出 + 阈值</small>
      </div>
      <div v-for="alarm in alarms" :key="alarm" class="alarm-item">
        <span></span>
        <em>{{ alarm }}</em>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Asset } from '../types'
import { aggregateHealth, predictAsset, riskColor } from '../services/healthModel'

const props = defineProps<{
  asset?: Asset
  assets: Asset[]
}>()

const prediction = computed(() => (props.asset ? predictAsset(props.asset) : predictAsset(props.assets[0])))
const summary = computed(() => aggregateHealth(props.assets))
const riskItems = computed(() => [
  { label: '健康', value: summary.value.riskCount.healthy },
  { label: '关注', value: summary.value.riskCount.watch },
  { label: '预警', value: summary.value.riskCount.warning },
  { label: '危险', value: summary.value.riskCount.danger },
])

const alarms = computed(() => {
  if (!props.asset) {
    return ['氯化氢压缩机：缸盖温度接近上限', '-45度冷冻机：后轴承位移异常', 'HCL 管线组：待接入壁厚清单']
  }
  return props.asset.sensors
    .filter((item) => item.risk !== 'healthy')
    .slice(0, 4)
    .map((item) => `${item.part} ${item.name} ${item.value}${item.unit}`)
})
</script>
