import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import campus from './campus-map.json'

const palettes = {
  historic: ['#9a6250', '#505a56', '#dbc3a2'],
  student: ['#c5a992', '#8e8176', '#416065'],
  academic: ['#b9a395', '#827c75', '#426774'],
  standard: ['#beb2a1', '#8a8980', '#5b7474'],
}

const material = color => new THREE.MeshStandardMaterial({ color, roughness: 0.93 })

function shape(points) {
  return new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)))
}

function surface(points, appearance, elevation, depth = 0) {
  const geometry = depth
    ? new THREE.ExtrudeGeometry(shape(points), { depth, bevelEnabled: false })
    : new THREE.ShapeGeometry(shape(points))
  geometry.rotateX(-Math.PI / 2)
  const mesh = new THREE.Mesh(geometry, appearance)
  mesh.position.y = elevation
  mesh.receiveShadow = true
  return mesh
}

function roadMesh(points, width, appearance, elevation) {
  const vertices = []
  const normals = []
  for (let index = 1; index < points.length; index++) {
    const [x, z] = points[index - 1]
    const [endX, endZ] = points[index]
    normals.push(new THREE.Vector2(endZ - z, x - endX).normalize())
  }
  const edges = points.map(([x, z], index) => {
    const before = normals[Math.max(0, index - 1)]
    const after = normals[Math.min(normals.length - 1, index)]
    const corner = before.clone().add(after).normalize()
    const offset = corner.multiplyScalar(width / (2 * Math.max(0.72, corner.dot(after))))
    return [[x + offset.x, elevation, z + offset.y], [x - offset.x, elevation, z - offset.y]]
  })
  for (let index = 1; index < points.length; index++) {
    const [x, z] = points[index - 1]
    const [endX, endZ] = points[index]
    const length = Math.hypot(endX - x, endZ - z)
    if (length < 0.05) continue
    const [a, d] = edges[index - 1]
    const [b, c] = edges[index]
    vertices.push(...a, ...c, ...b, ...a, ...d, ...c)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, appearance)
  mesh.receiveShadow = true
  return mesh
}

function addBuildings(group) {
  const windowGeometry = new THREE.BoxGeometry(1, 1, 1)
  const frame = new THREE.Object3D()
  for (const [style, colors] of Object.entries(palettes)) {
    const windows = []
    const facade = material(colors[0])
    const roof = material(colors[1])
    for (const building of campus.buildings.filter(item => item.style === style)) {
      const { footprint, height } = building
      const walls = surface(footprint, facade, 0.07, height)
      walls.castShadow = true
      group.add(walls, surface(footprint, roof, height + 0.08, 0.32))
      const edges = footprint.map((start, i) => [start, footprint[(i + 1) % footprint.length]])
      const winding = Math.sign(edges.reduce((total, [[x,z],[a,b]]) => total + x*b - a*z, 0))
      for (const [[x, z], [endX, endZ]] of edges) {
        const dx = endX - x
        const dz = endZ - z
        const length = Math.hypot(dx, dz)
        if (length < 4.6) continue
        const columns = Math.floor(length / 4.1)
        const floors = Math.max(1, Math.round(height / 3.7))
        for (let col = 0; col < columns; col++) {
          for (let floor = 0; floor < floors; floor++) {
            const along = (col + 0.5) / columns
            frame.position.set(x + along * dx + winding * dz / length * 0.06,
              (floor + 0.56) * height / floors, z + along * dz - winding * dx / length * 0.06)
            frame.rotation.y = -Math.atan2(dz, dx)
            frame.scale.set(style === 'historic' ? 1.02 : 2.35, style === 'historic' ? 2.05 : 1.55, 0.16)
            frame.updateMatrix()
            windows.push(frame.matrix.clone())
          }
        }
      }
    }
    if (windows.length) {
      const panes = new THREE.InstancedMesh(windowGeometry, material(colors[2]), windows.length)
      windows.forEach((matrix, index) => panes.setMatrixAt(index, matrix))
      group.add(panes)
    }
  }
}

function addField(group, footprint) {
  const center = footprint.reduce((total, point) => total.add(new THREE.Vector2(...point)), new THREE.Vector2()).multiplyScalar(0.25)
  const across = new THREE.Vector2(...footprint[1]).sub(new THREE.Vector2(...footprint[0]))
  const along = new THREE.Vector2(...footprint[2]).sub(new THREE.Vector2(...footprint[1]))
  const halfWidth = across.length() / 2
  const halfLength = along.length() / 2
  across.normalize()
  along.normalize()
  const at = (x, z) => [center.x + across.x * x + along.x * z, center.y + across.y * x + along.y * z]
  const radius = halfWidth + 10
  function oval(offset) {
    const points = []
    for (const direction of [1, -1]) {
      for (let i = 0; i <= 32; i++) {
        const angle = i / 32 * Math.PI + (direction === 1 ? 0 : Math.PI)
        const r = radius + offset
        points.push(at(Math.cos(angle) * r, direction * (halfLength - 6) + Math.sin(angle) * r))
      }
    }
    return points
  }

  group.add(surface(oval(0), material('#994d42'), 0.22))
  group.add(surface(oval(-8), material('#688855'), 0.24))
  const paint = material('#e7d9bc')
  paint.side = THREE.DoubleSide
  for (let lane = 1; lane < 6; lane++) {
    const line = oval(-lane * 1.27)
    group.add(roadMesh([...line, line[0]], 0.16, paint, 0.254))
  }
  const turf = ['#55784a', '#618750'].map(material)
  for (let stripe = 0; stripe < 10; stripe++) {
    const z = -halfLength + stripe * halfLength / 5
    const end = z + halfLength / 5
    group.add(surface([at(-halfWidth, z), at(halfWidth, z), at(halfWidth, end), at(-halfWidth, end)],
      turf[stripe % 2], 0.26))
    group.add(roadMesh([at(-halfWidth, z), at(halfWidth, z)], 0.18, paint, 0.275))
  }
  const edge = [...footprint, footprint[0]]
  group.add(roadMesh(edge, 0.35, paint, 0.28))
}

function inside([x, z], ring) {
  let result = false
  for (let i = 0, last = ring.length - 1; i < ring.length; last = i++) {
    const [a, b] = ring[i]
    const [c, d] = ring[last]
    if ((b > z) !== (d > z) && x < a + (z - b) * (c - a) / (d - b)) result = !result
  }
  return result
}

function addTrees(group, model) {
  const avenues = campus.paths.flatMap(path => path.points)
  const sites = []
  for (let x = -310; x < 500; x += 37) {
    for (let z = -550; z < 265; z += 37) {
      const noise = Math.sin(x * 13 + z * 7)
      const point = [x + 12 * noise, z + 8 * Math.cos(z + x)]
      if (noise < -0.13 || !inside(point, campus.boundary)) continue
      if (campus.buildings.some(({ footprint }) => inside(point, footprint) || footprint.some(p => Math.hypot(point[0] - p[0], point[1] - p[1]) < 6))) continue
      if (campus.pitches.some(({ footprint }) => inside(point, footprint) || footprint.some(p => Math.hypot(point[0] - p[0], point[1] - p[1]) < 25))) continue
      if (avenues.some(p => Math.hypot(point[0] - p[0], point[1] - p[1]) < 7)) continue
      if (point[0] > 127 && point[0] < 275 && point[1] > -95 && point[1] < 120) continue
      sites.push([...point, noise])
    }
  }
  model.updateMatrixWorld(true)
  const tree = new THREE.Object3D()
  model.traverse(part => {
    if (!part.isMesh) return
    const grove = new THREE.InstancedMesh(part.geometry, part.material, sites.length)
    sites.forEach(([x, z, noise], index) => {
      tree.position.set(x, 0.16, z)
      tree.rotation.y = noise * Math.PI
      tree.scale.setScalar(0.66 + noise * 0.30)
      tree.updateMatrix()
      grove.setMatrixAt(index, tree.matrix.clone().multiply(part.matrixWorld))
    })
    grove.castShadow = true
    group.add(grove)
  })
}

export async function buildMappedCampus() {
  const group = new THREE.Group()
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2200, 2200), material('#aab292'))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(70, -0.09, -150)
  ground.receiveShadow = true
  group.add(ground, surface(campus.boundary, material('#8d9f76'), 0))
  for (const green of campus.greens) group.add(surface(green, material('#789066'), 0.015))

  const road = material('#716f69')
  const sidewalk = material('#c5b7a0')
  road.side = sidewalk.side = THREE.DoubleSide
  for (const path of campus.paths) {
    group.add(roadMesh(path.points, path.width, path.walk ? sidewalk : road, path.walk ? 0.112 : 0.08))
  }
  addBuildings(group)
  for (const { name, footprint } of campus.pitches) {
    if (name === 'Hotchkiss Field') addField(group, footprint)
    else group.add(surface(footprint, material('#66864d'), 0.15))
  }

  const loader = new GLTFLoader()
  const parts = ['campus-railing-run', 'clock-tower', 'campus-bench',
    'campus-map-board', 'bleacher-stand-run', 'oak-tree-50ee7c']
  const models = await Promise.all(parts.map(async part => {
    const { scene } = await loader.loadAsync('/campus-parts/' + part + '.glb')
    return [part, scene]
  }))
  const assets = Object.fromEntries(models)
  function place(part, x, z, rotation = 0, scale = 1) {
    const item = assets[part].clone()
    item.position.set(x, 0.16, z)
    item.rotation.y = rotation
    item.scale.setScalar(scale)
    item.traverse(child => {
      if (child.isMesh) child.castShadow = child.receiveShadow = true
    })
    group.add(item)
  }

  const chapelRoof = new THREE.Shape([
    new THREE.Vector2(-8.5, 0), new THREE.Vector2(8.5, 0), new THREE.Vector2(0, 6.2),
  ])
  const roofGeometry = new THREE.ExtrudeGeometry(chapelRoof, { depth: 38, bevelEnabled: false })
  roofGeometry.translate(0, 0, -19)
  const roof = new THREE.Mesh(roofGeometry, material('#555955'))
  roof.position.set(-74.5, 11.35, 140)
  roof.rotation.y = 1.07
  roof.castShadow = true
  group.add(roof)
  place('clock-tower', -98, 126, -0.45, 1.85)
  place('campus-map-board', 57, -90, -0.4, 1.7)
  for (const [x, z] of [[-51, 146], [33, 23], [22, 44], [13, 89], [-78, 224]]) {
    place('campus-bench', x, z, -0.45, 1.12)
  }
  for (let i = 0; i < 15; i++) {
    const distance = i * 2.5
    place('bleacher-stand-run', 132 + 0.48 * distance, 46 - 0.88 * distance, -0.50, 2)
  }
  for (const side of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.45, 3.45, 1.45), material('#ad8b70'))
    pier.position.set(-66 + side * 4.9, 1.725, 224 + side * 2.45)
    pier.rotation.y = -0.48
    pier.castShadow = true
    group.add(pier)
    for (let i = 1; i <= 5; i++) {
      place('campus-railing-run', -66 + side * (4.9 + i * 1.35), 224 + side * (2.45 + i * 0.70), -0.48, 1.35)
    }
  }
  addTrees(group, assets['oak-tree-50ee7c'])
  return group
}
