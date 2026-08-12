import * as THREE from 'three'
import type { ParticleMode } from '../experience/types'
import { PerformanceGovernor, splitParticleBudget } from '../experience/PerformanceGovernor'
import {
  createCompanionOrbitPoints,
  createDeclarationPoints,
  createDeviationPoints,
  createDormantPoints,
  createMessageOrbitPoints,
  createResponseCorePoints,
  createStarFlowerPoints,
} from './pointGenerators'

type ParticleLayer = {
  current: Float32Array
  target: Float32Array
  geometry: THREE.BufferGeometry
  material: THREE.PointsMaterial
  points: THREE.Points
}

function createParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')!
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 31)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.16, '#fff5e7')
  gradient.addColorStop(0.44, '#b9a4ff')
  gradient.addColorStop(1, 'rgba(77,58,166,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

export class ParticleUniverse {
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100)
  private readonly renderer: THREE.WebGLRenderer
  private readonly texture = createParticleTexture()
  private readonly layers: ParticleLayer[] = []
  private readonly governor = new PerformanceGovernor()
  private animation = 0
  private visible = true
  private frozen = false
  private progress = 0
  private intensity = 0.88
  private mode: ParticleMode = 'dormant'
  private lastFrame = performance.now()
  private burstEnergy = 0
  private readonly resizeObserver: ResizeObserver

  constructor(private readonly host: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
    this.renderer.setClearColor(0x000000, 0)
    this.createLayers()
    this.camera.position.z = 12
    this.host.appendChild(this.renderer.domElement)
    this.resizeObserver = new ResizeObserver(this.resize)
    this.resizeObserver.observe(host)
    document.addEventListener('visibilitychange', this.visibilityChange)
    this.resize()
    this.tick()
  }

  setMode(mode: ParticleMode) {
    if (this.mode === mode) return
    this.mode = mode
    for (const layer of this.layers) layer.target = this.createTarget(layer.current.length / 3)
    const color = mode === 'deviation' ? 0xff9ab7
      : mode === 'declaration' ? 0xffd88f
        : mode === 'starFlower' ? 0xffc6a7
          : mode === 'responseCore' ? 0xffd58f
          : 0xbba9ff
    for (const layer of this.layers) layer.material.color.set(color)
  }

  setProgress(value: number) { this.progress = Math.max(0, Math.min(1, value)) }
  setFrozen(value: boolean) { this.frozen = value }
  setIntensity(value: number) { this.intensity = Math.max(0.2, Math.min(1, value)); this.updateOpacity() }
  burst() { this.burstEnergy = 1 }

  private createLayers() {
    const sizes = [0.07, 0.115, 0.18]
    const opacities = [0.28, 0.48, 0.72]
    splitParticleBudget(this.governor.particleCount).forEach((count, index) => {
      const current = this.createTarget(count)
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.BufferAttribute(current, 3))
      const material = new THREE.PointsMaterial({
        size: sizes[index], map: this.texture, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, color: 0xc4b1ff, opacity: opacities[index],
      })
      const points = new THREE.Points(geometry, material)
      points.position.z = (index - 1) * 1.5
      points.scale.setScalar(0.9 + index * 0.09)
      this.scene.add(points)
      this.layers.push({ current, target: this.createTarget(count), geometry, material, points })
    })
  }

  private createTarget(count: number) {
    if (this.mode === 'messageOrbit') return createMessageOrbitPoints(count)
    if (this.mode === 'companionOrbit') return createCompanionOrbitPoints(count)
    if (this.mode === 'deviation') return createDeviationPoints(count)
    if (this.mode === 'declaration') return createDeclarationPoints(count)
    if (this.mode === 'starFlower') return createStarFlowerPoints(count)
    if (this.mode === 'responseCore') return createResponseCorePoints(count)
    return createDormantPoints(count)
  }

  private rebuildLayers() {
    const counts = splitParticleBudget(this.governor.particleCount)
    this.layers.forEach((layer, index) => {
      layer.geometry.dispose()
      layer.current = this.createTarget(counts[index])
      layer.target = this.createTarget(counts[index])
      layer.geometry = new THREE.BufferGeometry()
      layer.geometry.setAttribute('position', new THREE.BufferAttribute(layer.current, 3))
      layer.points.geometry = layer.geometry
    })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.governor.tier === 'low' ? 1 : 1.4))
  }

  private updateOpacity() {
    const bases = [0.28, 0.48, 0.72]
    this.layers.forEach((layer, index) => {
      layer.material.opacity = bases[index] * this.intensity * (0.74 + this.progress * 0.26)
    })
  }

  private tick = (now = performance.now()) => {
    const frameMs = Math.min(100, now - this.lastFrame)
    this.lastFrame = now
    if (this.visible) {
      if (this.governor.recordFrame(frameMs)) this.rebuildLayers()
      const easing = this.frozen ? 0.004 : 0.032 + this.progress * 0.012
      const chaotic = this.mode === 'deviation'
      const coreEnergy = this.mode === 'responseCore' ? 1.9 : 1
      this.layers.forEach((layer, layerIndex) => {
        const positions = layer.geometry.getAttribute('position') as THREE.BufferAttribute
        const array = positions.array as Float32Array
        for (let index = 0; index < array.length; index += 1) {
          array[index] += (layer.target[index] - array[index]) * easing
          if (this.burstEnergy > 0.01 && index % 3 !== 2) array[index] *= 1 + this.burstEnergy * 0.003
        }
        positions.needsUpdate = true
        if (!this.frozen) {
          layer.points.rotation.z += (chaotic ? 0.0016 : 0.00022 * coreEnergy) * (layerIndex + 1)
          layer.points.rotation.y += 0.00012 * (3 - layerIndex)
        }
      })
      this.burstEnergy *= 0.94
      this.updateOpacity()
      this.renderer.render(this.scene, this.camera)
    }
    this.animation = requestAnimationFrame(this.tick)
  }

  private resize = () => {
    const width = this.host.clientWidth || 390
    const height = this.host.clientHeight || 844
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height, false)
  }

  private visibilityChange = () => { this.visible = !document.hidden; this.lastFrame = performance.now() }

  dispose() {
    cancelAnimationFrame(this.animation)
    this.resizeObserver.disconnect()
    document.removeEventListener('visibilitychange', this.visibilityChange)
    for (const layer of this.layers) { layer.geometry.dispose(); layer.material.dispose() }
    this.texture.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
