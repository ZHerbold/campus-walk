import * as THREE from 'three'
import { garages, garagePoint, groundAt } from './terrain.js'

const concrete = '#b4ab96'
const retaining = '#93866e'
const asphalt = '#686864'
const stripe = '#e5decc'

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
    function box(color, x, y, z, w, h, d, tilt = 0) {
      if (!pieces.has(color)) pieces.set(color, [])
      pieces.get(color).push({ x, y, z, w, h, d, tilt })
    }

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

    const cube = new THREE.BoxGeometry(1, 1, 1)
    const transform = new THREE.Object3D()
    for (const [color, boxes] of pieces) {
      const mesh = new THREE.InstancedMesh(cube, new THREE.MeshStandardMaterial({ color, roughness: 0.96 }), boxes.length)
      mesh.castShadow = color !== stripe
      mesh.receiveShadow = true
      boxes.forEach(({ x, y, z, w, h, d, tilt }, index) => {
        transform.position.set(x, y, z)
        transform.scale.set(w, h, d)
        transform.rotation.x = tilt
        transform.updateMatrix()
        mesh.setMatrixAt(index, transform.matrix)
      })
      structure.add(mesh)
    }
    group.add(structure)
  }
}
