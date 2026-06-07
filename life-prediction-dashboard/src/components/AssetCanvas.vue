<template>
  <section class="asset-canvas">
    <div v-if="!asset" class="category-board glass-panel">
      <div class="panel-title">
        <span>{{ title }}</span>
        <small>选择设备进入单机模型、测点和寿命预测</small>
      </div>
      <div class="asset-card-grid">
        <button v-for="item in categoryAssets" :key="item.id" class="asset-card" type="button" @click="emit('select-asset', item.id)">
          <span class="priority" :class="item.priority">{{ item.priority === 'high' ? '重点' : '常规' }}</span>
          <strong>{{ item.name }}</strong>
          <em>{{ item.structure }}</em>
          <div class="asset-card-meta">
            <span>{{ item.count }} 台</span>
            <span>{{ item.pointCount }} 点</span>
            <span>{{ item.newSensors }} 新增</span>
          </div>
        </button>
      </div>
    </div>

    <div v-else class="single-asset">
      <div class="machine-panel glass-panel">
        <div class="canvas-topline">
          <div>
            <span class="eyebrow">{{ asset.system }} / {{ asset.code }}</span>
            <h2>{{ asset.name }}</h2>
          </div>
          <div class="status-pills">
            <el-tag effect="dark" :style="{ '--el-tag-bg-color': riskColor(prediction.risk), '--el-tag-border-color': riskColor(prediction.risk) }">
              {{ riskText(prediction.risk) }}
            </el-tag>
            <el-tag effect="plain">FBX 预留</el-tag>
          </div>
        </div>
        <ThreeModelViewer :asset="asset" :selected-sensor-id="selectedSensor?.id" @select-sensor="selectedSensor = $event" />
        <div class="sensor-callouts">
          <button
            v-for="point in asset.sensors"
            :key="point.id"
            type="button"
            class="callout-card"
            :class="{ active: selectedSensor?.id === point.id }"
            @click="selectedSensor = point"
          >
            <span :style="{ background: sensorKindMeta[point.kind].color }"></span>
            <strong>{{ point.part }}</strong>
            <em>{{ point.name }}：{{ point.value }} {{ point.unit }}</em>
          </button>
        </div>
      </div>

      <div class="asset-facts">
        <div class="glass-panel fact-panel">
          <div class="panel-title">
            <span>关键部位</span>
            <small>从传感点映射到模型部件</small>
          </div>
          <div class="part-tags">
            <el-tag v-for="part in parts" :key="part" effect="dark">{{ part }}</el-tag>
          </div>
        </div>
        <LayoutEditor />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import ThreeModelViewer from './ThreeModelViewer.vue'
import LayoutEditor from './LayoutEditor.vue'
import type { Asset, SensorPoint } from '../types'
import { predictAsset, riskColor, riskText } from '../services/healthModel'
import { sensorKindMeta } from '../data/mock'

const props = defineProps<{
  asset?: Asset
  categoryAssets: Asset[]
  title: string
}>()

const emit = defineEmits<{
  'select-asset': [assetId: string]
}>()

const selectedSensor = ref<SensorPoint | undefined>(props.asset?.sensors[0])

watch(
  () => props.asset?.id,
  () => {
    selectedSensor.value = props.asset?.sensors[0]
  },
)

const prediction = computed(() => (props.asset ? predictAsset(props.asset) : predictAsset(props.categoryAssets[0])))

const parts = computed(() => Array.from(new Set(props.asset?.sensors.map((item) => item.part) || [])))
</script>
