export type RandomSource = () => number

export function createStarPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    points[index * 3] = (random() - 0.5) * 18
    points[index * 3 + 1] = (random() - 0.5) * 28
    points[index * 3 + 2] = (random() - 0.5) * 8
  }
  return points
}

export function createOrbitPoints(count: number): Float32Array {
  const points = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 8
    const ring = 2.4 + (index % 4) * 0.48
    points[index * 3] = Math.cos(angle) * ring
    points[index * 3 + 1] = Math.sin(angle) * ring * 0.58
    points[index * 3 + 2] = Math.sin(angle * 0.7) * 0.6
  }
  return points
}

export function createChaosPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = createStarPoints(count, random)
  for (let index = 0; index < count; index += 1) {
    points[index * 3] *= 0.65
    points[index * 3 + 1] *= 0.38
  }
  return points
}

export function createHeartPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const t = (index / count) * Math.PI * 2
    const depth = (random() - 0.5) * 0.8
    points[index * 3] = (16 * Math.sin(t) ** 3) * 0.21 + depth * 0.2
    points[index * 3 + 1] = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.21 + depth * 0.15
    points[index * 3 + 2] = depth
  }
  return points
}

export function createRosePoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const ratio = index / count
    const angle = ratio * Math.PI * 18
    const petal = 1.2 + Math.sin(angle * 2.5) * 0.55
    const radius = Math.sqrt(ratio) * 3.5 * petal
    points[index * 3] = Math.cos(angle) * radius + (random() - 0.5) * 0.18
    points[index * 3 + 1] = Math.sin(angle) * radius * 0.75 + (random() - 0.5) * 0.18
    points[index * 3 + 2] = (1 - ratio) * 1.8 + Math.sin(angle * 1.3) * 0.45
  }
  return points
}

export function createMilkTeaPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const ratio = index / count
    const angle = ratio * Math.PI * 15
    const radius = 0.8 + random() * 2.2
    points[index * 3] = Math.cos(angle) * radius
    points[index * 3 + 1] = 5 - ratio * 10
    points[index * 3 + 2] = Math.sin(angle) * radius * 0.5
  }
  return points
}

export function createDormantPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = createStarPoints(count, random)
  for (let index = 0; index < count; index += 1) {
    points[index * 3] *= 0.82
    points[index * 3 + 1] *= 0.82
    points[index * 3 + 2] -= 1.5
  }
  return points
}

export function createMessageOrbitPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const lane = index % 4
    const angle = (index / count) * Math.PI * 18 + lane * 0.72
    const radius = 2.1 + lane * 0.62 + (random() - 0.5) * 0.18
    points[index * 3] = Math.cos(angle) * radius
    points[index * 3 + 1] = Math.sin(angle) * radius * 0.62
    points[index * 3 + 2] = (lane - 1.5) * 0.48 + Math.sin(angle * 0.3) * 0.2
  }
  return points
}

export function createCompanionOrbitPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const companion = index % 3 === 0
    const angle = (index / count) * Math.PI * (companion ? 22 : 10)
    const radius = companion ? 3.4 : 1.2 + random() * 0.45
    points[index * 3] = Math.cos(angle) * radius
    points[index * 3 + 1] = Math.sin(angle) * radius * (companion ? 0.52 : 0.8)
    points[index * 3 + 2] = companion ? Math.sin(angle * 0.5) * 0.7 : (random() - 0.5) * 1.2
  }
  return points
}

export function createDeviationPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = createMessageOrbitPoints(count, random)
  for (let index = 0; index < count; index += 1) {
    const fracture = index % 5 === 0 ? 2.4 : 0.38
    points[index * 3] += (random() - 0.5) * fracture
    points[index * 3 + 1] += (random() - 0.5) * fracture
    points[index * 3 + 2] += (random() - 0.5) * 2
  }
  return points
}

export function createDeclarationPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const ratio = index / Math.max(1, count - 1)
    points[index * 3] = (random() - 0.5) * (0.2 + ratio * 0.9)
    points[index * 3 + 1] = -5 + ratio * 10
    points[index * 3 + 2] = (random() - 0.5) * 0.8
  }
  return points
}

export function createStarFlowerPoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const ratio = index / count
    const angle = ratio * Math.PI * 34
    const petals = 0.62 + Math.abs(Math.sin(angle * 3.5)) * 1.55
    const radius = Math.sqrt(ratio) * 4.2 * petals
    points[index * 3] = Math.cos(angle) * radius + (random() - 0.5) * 0.12
    points[index * 3 + 1] = Math.sin(angle) * radius * 0.72 + (random() - 0.5) * 0.12
    points[index * 3 + 2] = (1 - ratio) * 2.4 + Math.sin(angle * 0.7) * 0.55
  }
  return points
}

export function createResponseCorePoints(count: number, random: RandomSource = Math.random): Float32Array {
  const points = new Float32Array(count * 3)
  const coreCount = Math.floor(count * 0.42)
  for (let index = 0; index < count; index += 1) {
    const offset = index * 3
    if (index < coreCount) {
      const ratio = (index + 1) / Math.max(1, coreCount)
      const radius = Math.cbrt(ratio) * 1.15
      const angle = index * 2.39996
      points[offset] = Math.cos(angle) * radius
      points[offset + 1] = Math.sin(angle) * radius
      points[offset + 2] = (random() - 0.5) * 1.1
      continue
    }

    const lane = index % 3
    const ratio = (index - coreCount) / Math.max(1, count - coreCount)
    const angle = ratio * Math.PI * 12 + lane * 0.7
    const radius = 2.7 + lane * 0.7
    points[offset] = Math.cos(angle) * radius
    points[offset + 1] = Math.sin(angle) * radius * (0.48 + lane * 0.06)
    points[offset + 2] = Math.sin(angle * 0.6) * (0.5 + lane * 0.2)
  }
  return points
}
