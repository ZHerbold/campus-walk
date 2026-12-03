import * as THREE from 'three'
import { garages, garagePoint, groundAt } from './terrain.js'

const concrete = '#b4ab96'
const retaining = '#93866e'
const asphalt = '#686864'
const stripe = '#e5decc'

function buildFieldHouseLot(garage, box) {
  const { width, length, portalZ } = garage
  const [lower, surface] = garage.decks
  const halfWidth = width / 2
  const halfLength = length / 2
  const portalWidth = 7.4
  const wallHeight = surface - lower - 0.44
  const wallY = lower + wallHeight / 2
  box(concrete, 0, surface - 0.24, 0, width, 0.48, length)
  box(asphalt, 0, surface, 0, width - 0.36, 0.04, length)
  box(asphalt, 1.5, lower - 0.13, 0, width - 3, 0.26, length)
  box('#393b39', halfWidth - 0.95, wallY, portalZ, 0.24, wallHeight, portalWidth)
  for (const side of [-1, 1]) {
    box(concrete, halfWidth + 1, wallY, portalZ + side * (portalWidth / 2 + 0.19), 2.5, wallHeight, 0.38)
  }
  for (const [start, end] of [[-halfLength, portalZ - portalWidth / 2], [portalZ + portalWidth / 2, halfLength]]) {
    box(concrete, halfWidth - 0.27, wallY, (start + end) / 2, 0.54, wallHeight, end - start)
  }
  const [x, z] = garagePoint(garage, halfWidth + 11, portalZ)
  const outside = groundAt(x, z)
  const slope = outside - lower
  box(asphalt, halfWidth + 5.2, lower + slope / 2 - 0.07, portalZ,
    Math.hypot(12, slope), 0.2, portalWidth - 0.15, 0, Math.atan2(slope, 12))
  for (const side of [-1, 1]) {
    box(concrete, side * (halfWidth - 0.19), surface + 0.27, 0, 0.38, 0.54, length)
    for (let z = -halfLength + 7; z < halfLength - 3; z += 2.7) {
      box(stripe, side * (halfWidth - 3.2), surface + 0.035, z, 5.4, 0.025, 0.09)
    }
  }
  for (const side of [-1, 1]) {
    box(concrete, side * (halfWidth - 2.6), surface + 0.27, -halfLength + 0.25, 5.2, 0.54, 0.45)
  }
  box(concrete, 0, surface + 0.27, halfLength - 0.22, width, 0.54, 0.44)

  // A street-side fence follows the verge, with a break at the lower approach.
  const fence = '#434844'
  const fenceX = halfWidth + 7
  for (let z = -halfLength + 1; z < halfLength - 2; z += 1.9) {
    if (Math.abs(z - portalZ) < 5.3) continue
    const start = groundAt(...garagePoint(garage, fenceX, z))
    const end = groundAt(...garagePoint(garage, fenceX, z + 1.9))
    box(fence, fenceX, start + 0.68, z, 0.10, 1.42, 0.10)
    for (const height of [0.38, 1.25]) {
      box(fence, fenceX, (start + end) / 2 + height, z + 0.95, 0.07, 0.075,
        Math.hypot(1.9, end - start), -Math.atan2(end - start, 1.9))
    }
    for (const offset of [0.38, 0.76, 1.14, 1.52]) {
      box(fence, fenceX, start + (end - start) * offset / 1.9 + 0.75, z + offset, 0.045, 1.38, 0.045)
    }
  }
}

function buildKdesGarage(garage, box) {
  const { width, length } = garage
  const [lower, surface] = garage.decks
  const halfWidth = width / 2
  const halfLength = length / 2
  const stairX = -13
  const deckColor = '#aaa9a2'

  // The upper lot is visible in Street View. The lower volume is approximate.
  box(retaining, 0, (lower + surface - 0.32) / 2, 0, width - 0.55, surface - lower - 0.32, length - 0.55)
  box(deckColor, 0, surface - 0.15, 0, width, 0.30, length)
  box(concrete, 0, surface + 0.29, halfLength - 0.22, width, 0.58, 0.44)
  for (const [start, end] of [[-halfWidth, -40], [-33, stairX - 1.65], [stairX + 1.65, halfWidth]]) {
    box(concrete, (start + end) / 2, surface + 0.29, -halfLength + 0.22, end - start, 0.58, 0.44)
  }
  for (let x = -halfWidth + 4; x < halfWidth - 4; x += 2.75) {
    box(stripe, x, surface + 0.013, halfLength - 2.7, 0.10, 0.026, 5.0)
    if (Math.abs(x + 36) > 5 && Math.abs(x - stairX) > 4) {
      box(stripe, x, surface + 0.013, -halfLength + 2.7, 0.10, 0.026, 5.0)
    }
  }

  const landingLength = 8
  const stairRun = 9
  const stairStart = -halfLength - landingLength
  const landing = groundAt(...garagePoint(garage, stairX, stairStart - stairRun)) + 0.17
  box(concrete, stairX, surface - 0.16, -halfLength - landingLength / 2, 3.15, 0.32, landingLength)
  const steps = Math.max(1, Math.ceil((landing - surface) / 0.17))
  const tread = stairRun / steps
  for (let step = 0; step < steps; step++) {
    const height = surface + (landing - surface) * (step + 1) / steps
    const z = stairStart - tread * (step + 0.5)
    box(concrete, stairX, height - 0.2, z, 3.15, 0.4, tread)
  }

  const approachLength = 11
  const westGrade = groundAt(...garagePoint(garage, -halfWidth - approachLength, 0)) + 0.15
  const drop = surface - westGrade
  box(deckColor, -halfWidth - approachLength / 2, (surface + westGrade) / 2 - 0.1, 0,
    Math.hypot(approachLength, drop), 0.2, 6.3, 0, Math.atan2(drop, approachLength))
}

export function addParking(group) {
  for (const garage of garages) {
    const { width, length, decks, angle, entry, plaza } = garage
    const approachX = garage.approachX ?? 0
    const approachLength = garage.approachLength ?? 13
    const rampLength = Math.min(17, length / 2)
    const structure = new THREE.Group()
    structure.position.set(garage.center[0], 0, garage.center[1])
    structure.rotation.y = angle
    structure.name = garage.id
    const pieces = new Map()
    function box(color, x, y, z, w, h, d, tilt = 0, crossSlope = 0) {
      if (!pieces.has(color)) pieces.set(color, [])
      pieces.get(color).push({ x, y, z, w, h, d, tilt, crossSlope })
    }

    if (garage.id === 'kdes') buildKdesGarage(garage, box)
    else if (garage.buried) buildFieldHouseLot(garage, box)
    else {
      for (const [index, deck] of decks.entries()) {
        const top = index === decks.length - 1
        function slab(left, right, front, rear) {
          const x = (left + right) / 2
          const z = (front + rear) / 2
          box(concrete, x, deck - 0.29, z, right - left, 0.58, rear - front)
          box(top && plaza ? '#b9a989' : asphalt, x, deck + 0.025, z, right - left, 0.05, rear - front)
        }
        if (index > 0 && !plaza) {
          const lip = -length / 2 + rampLength + 1.4
          slab(-width / 2, width / 2, lip, length / 2)
          slab(-width / 2, width / 2 - 7.5, -length / 2, lip)
          slab(width / 2 - 2.1, width / 2, -length / 2, lip)
        } else slab(-width / 2, width / 2, -length / 2, length / 2)

        for (const side of [-1, 1]) {
          box(concrete, side * (width / 2 - 0.25), deck + 0.36, 0, 0.5, 0.72, length)
          if (top && plaza) {
            box(retaining, side * (width / 2 - 0.3), deck + 0.91, 0, 0.12, 0.11, length)
          } else {
            for (let z = -length / 2 + 3.2; z < length / 2 - 1; z += 2.8) {
              if (side > 0 && !plaza && z < -length / 2 + rampLength + 2) continue
              box(stripe, side * (width / 2 - 3.1), deck + 0.065, z, 5.1, 0.03, 0.105)
            }
          }
        }

        for (const end of [-1, 1]) {
          if ((top && plaza) || (!top && end === entry)) {
            for (const side of [-1, 1]) {
              const low = side < 0 ? -width / 2 : approachX + 3.75
              const high = side < 0 ? approachX - 3.75 : width / 2
              box(concrete, (low + high) / 2, deck + 0.34, end * (length / 2 - 0.25),
                high - low, 0.68, 0.45)
            }
          } else {
            box(concrete, 0, deck + 0.33, end * (length / 2 - 0.25), width, 0.66, 0.45)
          }
        }

        if (top) continue
        const clear = decks[index + 1] - deck - 0.55
        for (const x of [-width / 2 + 0.5, width / 2 - 0.5, 0]) {
          for (let z = -length / 2 + 0.6; z < length / 2; z += 7.5) {
            if (Math.abs(x - approachX) < 3.8) continue
            box(concrete, x, deck + clear / 2, z, 0.62, clear, 0.72)
          }
        }
        if (plaza) continue
        const delta = decks[index + 1] - deck
        box(concrete, width / 2 - 4.8, deck + delta / 2 - 0.05, -length / 2 + rampLength / 2 + 1.4,
          5.2, 0.38, Math.hypot(rampLength, delta), -Math.atan2(delta, rampLength))
      }

      const entryZ = entry * length / 2
      const [outX, outZ] = garagePoint(garage, approachX, entryZ + entry * approachLength)
      const outside = groundAt(outX, outZ) + 0.13
      const floor = decks[0]
      const fall = outside - floor
      box(asphalt, approachX, (outside + floor) / 2 - 0.05, entryZ + entry * approachLength / 2, 7.4, 0.26,
        Math.hypot(approachLength, fall), -entry * Math.atan2(fall, approachLength))
      const top = decks.at(-1)
      if (plaza) {
        for (const x of [approachX - 4.3, approachX + 4.3]) {
          box(concrete, x, (floor + top) / 2, entryZ + entry * 3.2, 0.72, top - floor, 0.72)
          box(concrete, x, top - 0.21, entryZ + entry * 2.9, 0.68, 0.58, 6.8)
        }
        box(concrete, approachX, top - 0.22, entryZ + entry * 3.4, 9.2, 0.55, 0.65)
        box('#d6a33c', approachX, floor + 2.75, entryZ + entry * 3.5, 7.75, 0.13, 0.13)
        box(concrete, 17, top - 0.24, -length / 2 - 4.5, 23, 0.48, 9.2)
      }

    }

    const cube = new THREE.BoxGeometry(1, 1, 1)
    const transform = new THREE.Object3D()
    for (const [color, boxes] of pieces) {
      const mesh = new THREE.InstancedMesh(cube, new THREE.MeshStandardMaterial({ color, roughness: 0.96 }), boxes.length)
      mesh.castShadow = color !== stripe
      mesh.receiveShadow = true
      boxes.forEach(({ x, y, z, w, h, d, tilt, crossSlope }, index) => {
        transform.position.set(x, y, z)
        transform.scale.set(w, h, d)
        transform.rotation.set(tilt, 0, crossSlope)
        transform.updateMatrix()
        mesh.setMatrixAt(index, transform.matrix)
      })
      structure.add(mesh)
    }
    group.add(structure)
  }
}
