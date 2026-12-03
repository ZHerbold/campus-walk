import grid from './terrain-data.json' with { type: 'json' }

export const terrainGrid = {
  origin: grid.origin,
  spacing: grid.spacing,
  columns: grid.heightsDm[0].length,
  rows: grid.heightsDm.length,
}

export const diningDeck = 12.8

export const garages = [
  { id: 'sixth-street', center: [-252, -68], width: 41, length: 77, angle: -0.49, decks: [5.9, 9.05, 12.2], entry: -1 },
  { id: 'hanson', center: [181, -216], width: 63, length: 69, angle: -0.50, decks: [7.7, diningDeck], entry: 1, plaza: true, approachX: -18, approachLength: 29 },
  { id: 'field-house', center: [146, 211], width: 24, length: 108, angle: -0.72, decks: [-2.2, 1.48], buried: true, portalZ: 27 },
  { id: 'mssd', center: [207, -381], width: 88, length: 23, angle: 0.18, decks: [11.9, 15.1, 18.3], entry: 1 },
  { id: 'kdes', center: [399, -256], width: 134, length: 20, angle: 0.42, decks: [5.5, 8.8] },
]

const interpolate = (a, b, t) => a + (b - a) * t

export function elevationAt(x, z) {
  const [startX, startZ] = grid.origin
  const [stepX, stepZ] = grid.spacing
  const column = Math.max(0, Math.min(terrainGrid.columns - 1, (x - startX) / stepX))
  const row = Math.max(0, Math.min(terrainGrid.rows - 1, (z - startZ) / stepZ))
  const x0 = Math.min(terrainGrid.columns - 2, Math.floor(column))
  const z0 = Math.min(terrainGrid.rows - 2, Math.floor(row))
  const a = grid.heightsDm[z0]
  const b = grid.heightsDm[z0 + 1]
  return grid.datum + interpolate(
    interpolate(a[x0], a[x0 + 1], column - x0),
    interpolate(b[x0], b[x0 + 1], column - x0),
    row - z0,
  ) / 10
}

export function groundAt(x, z) {
  return elevationAt(x, z) - grid.datum
}

export function garagePoint(garage, localX, localZ) {
  const c = Math.cos(garage.angle)
  const s = Math.sin(garage.angle)
  return [garage.center[0] + c * localX + s * localZ, garage.center[1] - s * localX + c * localZ]
}

export function gradeAt(x, z) {
  let ground = groundAt(x, z)
  for (const garage of garages) {
    const dx = x - garage.center[0]
    const dz = z - garage.center[1]
    if (Math.abs(dx) > 70 || Math.abs(dz) > 70) continue
    const c = Math.cos(garage.angle)
    const s = Math.sin(garage.angle)
    const localX = c * dx - s * dz
    const localZ = s * dx + c * dz
    const edge = Math.max(Math.abs(localX) - garage.width / 2, Math.abs(localZ) - garage.length / 2)
    if (garage.id === 'kdes') {
      const surface = garage.decks[1]
      const blend = Math.max(0, Math.min(1, 1 - edge / 3))
      ground = interpolate(ground, Math.min(ground, surface - 0.25), blend)
      continue
    }
    if (garage.buried) {
      const [lower, surface] = garage.decks
      const gradeWeight = Math.max(0, Math.min(1, 1 - edge / 5))
      ground = interpolate(ground, surface - 0.24, gradeWeight)
      const fromEdge = localX - garage.width / 2
      const fromPortal = Math.abs(localZ - garage.portalZ)
      if (fromEdge >= -9 && fromEdge <= 16 && fromPortal < 10) {
        const cut = Math.min(1, (10 - fromPortal) / 4, (16 - fromEdge) / 4)
        ground = interpolate(ground, Math.min(ground, lower - 0.3), cut)
      }
      continue
    }
    const weight = Math.max(0, Math.min(1, 1 - edge / 8))
    ground = interpolate(ground, Math.min(ground, garage.decks[0] - 0.35), weight)
    if (garage.approachLength) {
      const extension = garage.entry * localZ - garage.length / 2
      const clearance = Math.abs(localX - garage.approachX)
      const approach = Math.max(0, Math.min(1, (10 - clearance) / 5,
        (garage.approachLength + 5 - extension) / 5))
      if (extension >= 0 && approach > 0) {
        const [endX, endZ] = garagePoint(garage, garage.approachX,
          garage.entry * (garage.length / 2 + garage.approachLength))
        const ramp = interpolate(garage.decks[0] - 0.34, groundAt(endX, endZ) - 0.05,
          Math.min(1, extension / garage.approachLength))
        ground = interpolate(ground, Math.min(ground, ramp), approach)
      }
    }
  }
  return ground
}
