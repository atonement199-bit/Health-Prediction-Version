<template>
  <div class="model-viewer">
    <div ref="mountRef" class="three-stage"></div>
    <button
      v-for="point in asset.sensors"
      :key="point.id"
      class="sensor-dot"
      type="button"
      :class="{ active: selectedSensorId === point.id }"
      :style="{
        left: `${point.x}%`,
        top: `${point.y}%`,
        '--sensor-color': sensorKindMeta[point.kind].color,
      }"
      @click.stop="emit('select-sensor', point)"
    >
      <span></span>
    </button>
    <div class="model-badge">
      <span>FBX 预留位</span>
      <strong>{{ asset.modelPath || '/models/' + asset.modelType + '.fbx' }}</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch, ref } from 'vue'
import * as THREE from 'three'
import type { Asset, SensorPoint } from '../types'
import { sensorKindMeta } from '../data/mock'

const props = defineProps<{
  asset: Asset
  selectedSensorId?: string
}>()

const emit = defineEmits<{
  'select-sensor': [sensor: SensorPoint]
}>()

const mountRef = ref<HTMLDivElement>()
let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let frame = 0

function addBox(group: THREE.Group, size: [number, number, number], position: [number, number, number], color = 0x22c8ff) {
  const geometry = new THREE.BoxGeometry(...size)
  const material = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.42,
    roughness: 0.32,
    emissive: new THREE.Color(color).multiplyScalar(0.12),
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...position)
  group.add(mesh)
  return mesh
}

function addCylinder(
  group: THREE.Group,
  radius: number,
  depth: number,
  position: [number, number, number],
  rotation: [number, number, number],
  color = 0x4be0ff,
) {
  const geometry = new THREE.CylinderGeometry(radius, radius, depth, 40)
  const material = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.55,
    roughness: 0.28,
    emissive: new THREE.Color(color).multiplyScalar(0.08),
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...position)
  mesh.rotation.set(...rotation)
  group.add(mesh)
  return mesh
}

function buildModel() {
  if (!scene) return
  const old = scene.getObjectByName('asset-model')
  if (old) scene.remove(old)
  const group = new THREE.Group()
  group.name = 'asset-model'

  // FBX 接入预留点：
  // 当前用简易几何模型保证前端效果和测点交互先成立。
  // 拿到真实模型后，可在这里按 asset.modelPath 接入 FBXLoader，并继续复用传感点覆盖层。
  if (props.asset.modelType === 'pipeline') {
    addCylinder(group, 0.28, 5.8, [0, 0, 0], [0, 0, Math.PI / 2], 0x41e6ff)
    addCylinder(group, 0.18, 1.8, [-1.9, 0.65, 0], [0, 0, 0.35], 0x7cf7d4)
    addCylinder(group, 0.18, 1.7, [1.6, -0.56, 0], [0, 0, -0.42], 0x7cf7d4)
  } else if (props.asset.modelType === 'pump') {
    addBox(group, [1.3, 0.9, 0.9], [-1.15, 0, 0], 0x38bdf8)
    addCylinder(group, 0.62, 0.72, [0.35, 0, 0], [Math.PI / 2, 0, 0], 0x49f0ff)
    addCylinder(group, 0.2, 2.4, [-0.25, 0, 0], [0, 0, Math.PI / 2], 0x9cecff)
    addBox(group, [2.5, 0.18, 1.05], [-0.35, -0.62, 0], 0x135ca5)
  } else if (props.asset.modelType === 'screw') {
    addBox(group, [3.7, 1.0, 1.1], [0, 0, 0], 0x25c2ff)
    addCylinder(group, 0.18, 3.4, [0, 0.12, 0.42], [0, 0, Math.PI / 2], 0xd3f9ff)
    addCylinder(group, 0.18, 3.4, [0, -0.12, -0.42], [0, 0, Math.PI / 2], 0x8aeaff)
    addBox(group, [1.1, 0.8, 0.9], [-2.5, 0, 0], 0x1b76d0)
    addBox(group, [1.0, 0.8, 0.9], [2.55, 0, 0], 0x1b76d0)
  } else {
    addBox(group, [1.7, 1.2, 1.0], [-2.0, 0, 0], 0x26c9ff)
    addCylinder(group, 0.24, 1.9, [-0.75, 0, 0], [0, 0, Math.PI / 2], 0xa6efff)
    addBox(group, [1.0, 0.72, 0.8], [0.1, 0, 0], 0x1b85e4)
    addCylinder(group, 0.32, 1.1, [1.05, 0, 0], [0, 0, Math.PI / 2], 0x40f7c4)
    addBox(group, [1.65, 1.05, 1.0], [2.1, 0, 0], 0x22b8f3)
    addBox(group, [4.8, 0.18, 1.1], [0.12, -0.78, 0], 0x134c96)
  }

  group.rotation.x = -0.22
  group.rotation.y = -0.38
  scene.add(group)
}

function init() {
  if (!mountRef.value) return
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(42, mountRef.value.clientWidth / mountRef.value.clientHeight, 0.1, 100)
  camera.position.set(0, 1.5, 7.2)
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(mountRef.value.clientWidth, mountRef.value.clientHeight)
  mountRef.value.appendChild(renderer.domElement)

  scene.add(new THREE.AmbientLight(0x7ecbff, 1.8))
  const light = new THREE.DirectionalLight(0xffffff, 2.2)
  light.position.set(2, 4, 5)
  scene.add(light)

  const grid = new THREE.GridHelper(7, 14, 0x1e81d8, 0x113c76)
  grid.position.y = -1.05
  scene.add(grid)
  buildModel()
  animate()
}

function animate() {
  if (!scene || !renderer || !camera) return
  const model = scene.getObjectByName('asset-model')
  if (model) model.rotation.y += 0.004
  renderer.render(scene, camera)
  frame = requestAnimationFrame(animate)
}

function resize() {
  if (!mountRef.value || !camera || !renderer) return
  camera.aspect = mountRef.value.clientWidth / mountRef.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(mountRef.value.clientWidth, mountRef.value.clientHeight)
}

onMounted(() => {
  init()
  window.addEventListener('resize', resize)
})

watch(
  () => props.asset.id,
  () => buildModel(),
)

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('resize', resize)
  renderer?.dispose()
  renderer?.domElement.remove()
  renderer = null
  scene = null
  camera = null
})
</script>
