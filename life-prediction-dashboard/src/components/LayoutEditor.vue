<template>
  <section class="layout-editor glass-panel">
    <div class="panel-title">
      <span>画布组件编排</span>
      <small>拖拽、复制、删除、保存布局 JSON</small>
    </div>
    <div class="editor-toolbar">
      <el-button size="small" @click="addWidget('model')">模型块</el-button>
      <el-button size="small" @click="addWidget('chart')">图表块</el-button>
      <el-button size="small" @click="addWidget('video')">视频块</el-button>
      <el-button size="small" @click="saveLayout">保存</el-button>
      <el-tag v-if="saved" type="success" effect="dark">已保存</el-tag>
    </div>
    <div ref="canvasRef" class="editor-canvas">
      <div
        v-for="widget in widgets"
        :key="widget.id"
        class="layout-widget"
        :class="widget.type"
        :style="{ left: `${widget.x}px`, top: `${widget.y}px`, width: `${widget.w}px`, height: `${widget.h}px` }"
        @pointerdown="startDrag($event, widget.id)"
      >
        <div class="widget-head">
          <strong>{{ widget.title }}</strong>
          <span>{{ widget.type }}</span>
        </div>
        <div class="widget-body">
          <span v-if="widget.type === 'model'">FBX / 简模</span>
          <span v-else-if="widget.type === 'chart'">趋势 / 雷达</span>
          <span v-else-if="widget.type === 'video'">现场视频</span>
          <span v-else-if="widget.type === 'alarm'">告警</span>
          <span v-else-if="widget.type === 'table'">数据表</span>
          <span v-else>健康指标</span>
        </div>
        <div class="widget-actions" @pointerdown.stop>
          <button type="button" @click="copyWidget(widget.id)">复制</button>
          <button type="button" @click="deleteWidget(widget.id)">删除</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CanvasWidget } from '../types'

const storageKey = 'hm-canvas-layout'
const saved = ref(false)
const canvasRef = ref<HTMLDivElement>()
const defaultWidgets: CanvasWidget[] = [
  { id: 'w-model', type: 'model', title: '模型预留', x: 18, y: 18, w: 150, h: 86 },
  { id: 'w-chart', type: 'chart', title: '趋势图', x: 188, y: 18, w: 150, h: 86 },
  { id: 'w-alarm', type: 'alarm', title: '告警卡', x: 358, y: 18, w: 130, h: 86 },
]

const widgets = ref<CanvasWidget[]>(loadLayout())

// 画布布局编辑说明：
// 原型阶段保存到 localStorage；接后端时把 saveLayout 改为 POST /health/layouts，
// 数据库存入 hm_canvas_layout.layout_json，方便组件复制、移动和页面二次编排。
let dragging: {
  id: string
  offsetX: number
  offsetY: number
} | null = null

function loadLayout() {
  try {
    const savedLayout = localStorage.getItem(storageKey)
    return savedLayout ? (JSON.parse(savedLayout) as CanvasWidget[]) : defaultWidgets
  } catch {
    return defaultWidgets
  }
}

function addWidget(type: CanvasWidget['type']) {
  widgets.value.push({
    id: `${type}-${Date.now()}`,
    type,
    title: type === 'model' ? '模型预留' : type === 'chart' ? '分析图表' : '现场视频',
    x: 24 + widgets.value.length * 16,
    y: 118,
    w: 150,
    h: 86,
  })
  saved.value = false
}

function startDrag(event: PointerEvent, id: string) {
  const widget = widgets.value.find((item) => item.id === id)
  const canvas = canvasRef.value
  if (!widget || !canvas) return
  const rect = canvas.getBoundingClientRect()
  dragging = {
    id,
    offsetX: event.clientX - rect.left - widget.x,
    offsetY: event.clientY - rect.top - widget.y,
  }
  window.addEventListener('pointermove', onDrag)
  window.addEventListener('pointerup', stopDrag, { once: true })
}

function onDrag(event: PointerEvent) {
  const canvas = canvasRef.value
  if (!dragging || !canvas) return
  const widget = widgets.value.find((item) => item.id === dragging?.id)
  if (!widget) return
  const rect = canvas.getBoundingClientRect()
  widget.x = Math.max(0, Math.min(rect.width - widget.w, event.clientX - rect.left - dragging.offsetX))
  widget.y = Math.max(0, Math.min(rect.height - widget.h, event.clientY - rect.top - dragging.offsetY))
  saved.value = false
}

function stopDrag() {
  window.removeEventListener('pointermove', onDrag)
  dragging = null
}

function copyWidget(id: string) {
  const widget = widgets.value.find((item) => item.id === id)
  if (!widget) return
  widgets.value.push({ ...widget, id: `${widget.type}-${Date.now()}`, x: widget.x + 18, y: widget.y + 18 })
  saved.value = false
}

function deleteWidget(id: string) {
  widgets.value = widgets.value.filter((item) => item.id !== id)
  saved.value = false
}

function saveLayout() {
  localStorage.setItem(storageKey, JSON.stringify(widgets.value))
  saved.value = true
}
</script>
