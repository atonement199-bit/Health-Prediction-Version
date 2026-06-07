<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="topbar-title">
        <span>Silicon Material Reliability Platform</span>
        <h1>硅基新材料设备寿命预测与健康管理</h1>
      </div>
      <div class="topbar-metrics">
        <div>
          <span>总体健康度</span>
          <strong>{{ overview.average }}</strong>
        </div>
        <div>
          <span>设备 / 测点</span>
          <strong>140 / 880</strong>
        </div>
        <div>
          <span>模型状态</span>
          <strong>预留中</strong>
        </div>
      </div>
    </header>

    <div class="workspace">
      <SidebarTree :tree="deviceTree" :active-id="activeNodeId" @select="handleSelect" />

      <main class="main-stage">
        <HealthOverview
          v-if="viewMode === 'overview'"
          :assets="assets"
          @open-category="openCategory"
        />
        <AssetCanvas
          v-else-if="viewMode === 'category' || viewMode === 'asset' || viewMode === 'pipeline'"
          :asset="selectedAsset"
          :category-assets="categoryAssets"
          :title="stageTitle"
          @select-asset="openAsset"
        />
        <SystemPlaceholder
          v-else-if="viewMode === 'models'"
          title="模型与算法管理"
          subtitle="FBX 模型、规则模型、预测模型统一预留"
          :items="modelItems"
        />
        <SystemPlaceholder
          v-else
          title="数据接入与网关"
          subtitle="利旧传感器、新增传感器、边缘网关和中心服务器接入"
          :items="gatewayItems"
        />
      </main>

      <RightInsightPanel :asset="selectedAsset" :assets="assets" />
    </div>

    <BottomAnalytics :asset="selectedAsset" :assets="assets" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import SidebarTree from './components/SidebarTree.vue'
import HealthOverview from './components/HealthOverview.vue'
import AssetCanvas from './components/AssetCanvas.vue'
import RightInsightPanel from './components/RightInsightPanel.vue'
import BottomAnalytics from './components/BottomAnalytics.vue'
import SystemPlaceholder from './components/SystemPlaceholder.vue'
import { assets, deviceTree, gatewayStats } from './data/mock'
import type { DeviceTreeNode } from './types'
import { aggregateHealth } from './services/healthModel'

type ViewMode = 'overview' | 'category' | 'asset' | 'pipeline' | 'models' | 'gateway'

const activeNodeId = ref('overview')
const selectedCategory = ref<string>()
const selectedAssetId = ref<string>()
const viewMode = ref<ViewMode>('overview')

const overview = computed(() => aggregateHealth(assets))

const selectedAsset = computed(() => assets.find((item) => item.id === selectedAssetId.value))

// 页面状态只根据“左侧树节点 + 当前资产/类别”切换，保留这个入口能方便后续迁入芋道菜单。
const categoryAssets = computed(() => {
  if (selectedAsset.value) return assets.filter((item) => item.category === selectedAsset.value?.category)
  if (selectedCategory.value) return assets.filter((item) => item.category === selectedCategory.value)
  return assets.filter((item) => item.priority === 'high')
})

const stageTitle = computed(() => {
  if (selectedAsset.value) return selectedAsset.value.name
  const map: Record<string, string> = {
    compressor: '压缩机类设备',
    chiller: '冷冻机类设备',
    air: '空压机类设备',
    pump: '泵类设备',
    pipeline: '管道壁厚预测',
  }
  return selectedCategory.value ? map[selectedCategory.value] || '设备健康管理' : '设备健康管理'
})

const modelItems = [
  { title: 'FBX 模型库', text: '按设备类别维护模型路径，当前用 Three.js 简模替代真实 FBX。' },
  { title: '传感点映射', text: '保存测点在模型上的 x/y/z 坐标、颜色、数据类别和部位名称。' },
  { title: '预测模型插槽', text: '预留规则模型、机器学习模型、腐蚀模型和专家阈值模型的注册位置。' },
  { title: '版本管理', text: '后续支持模型版本、参数版本和设备类别模板的复制复用。' },
]

const gatewayItems = [
  { title: '新增传感器', text: `${gatewayStats.newSensors} 个新增测点需要接入采集站。` },
  { title: '利旧传感器', text: `${gatewayStats.reusedSensors} 个现有传感器需要统一接入。` },
  { title: '边缘网关', text: `${gatewayStats.gateways} 个边缘网关，支持 32 通道和 4 通道采集器。` },
  { title: '中心服务器', text: '预留中心服务器与 Redis 缓存、MySQL 历史库对接。' },
]

function handleSelect(node: DeviceTreeNode) {
  activeNodeId.value = node.id
  selectedCategory.value = node.category
  selectedAssetId.value = node.assetId

  if (node.nodeType === 'overview') {
    viewMode.value = 'overview'
    selectedCategory.value = undefined
    selectedAssetId.value = undefined
  } else if (node.nodeType === 'asset') {
    viewMode.value = node.category === 'pipeline' || selectedAsset.value?.assetType === 'pipeline' ? 'pipeline' : 'asset'
  } else if (node.nodeType === 'pipeline') {
    viewMode.value = 'pipeline'
    selectedCategory.value = 'pipeline'
    selectedAssetId.value = node.assetId
  } else if (node.nodeType === 'models') {
    viewMode.value = 'models'
    selectedAssetId.value = undefined
  } else if (node.nodeType === 'gateway') {
    viewMode.value = 'gateway'
    selectedAssetId.value = undefined
  } else {
    viewMode.value = 'category'
  }
}

function openCategory(category: string) {
  activeNodeId.value = category
  selectedCategory.value = category
  selectedAssetId.value = undefined
  viewMode.value = category === 'pipeline' ? 'pipeline' : 'category'
}

function openAsset(assetId: string) {
  activeNodeId.value = assetId
  selectedAssetId.value = assetId
  selectedCategory.value = assets.find((item) => item.id === assetId)?.category
  viewMode.value = selectedCategory.value === 'pipeline' ? 'pipeline' : 'asset'
}
</script>
