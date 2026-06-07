<template>
  <aside class="sidebar glass-panel">
    <div class="sidebar-brand">
      <div class="brand-mark"></div>
      <div>
        <strong>寿命预测</strong>
        <span>Health Twin</span>
      </div>
    </div>

    <el-tree
      class="device-tree"
      :data="tree"
      node-key="id"
      :props="{ label: 'label', children: 'children' }"
      :default-expanded-keys="['device-health', 'compressor', 'pipeline-root']"
      :current-node-key="activeId"
      highlight-current
      @node-click="handleNodeClick"
    />

    <div class="sidebar-summary">
      <div>
        <span>设备资产</span>
        <strong>140</strong>
      </div>
      <div>
        <span>采集测点</span>
        <strong>880</strong>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import type { DeviceTreeNode } from '../types'

defineProps<{
  tree: DeviceTreeNode[]
  activeId: string
}>()

const emit = defineEmits<{
  select: [node: DeviceTreeNode]
}>()

function handleNodeClick(node: DeviceTreeNode) {
  emit('select', node)
}
</script>
