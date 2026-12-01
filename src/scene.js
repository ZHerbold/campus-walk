import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const kitFolder = '/kit/university/'
const roomHeight = 4.65
const extraFiles = {
  lab: 'oscilloscope-bench-station-495b09',
  turf: 'turf-pitch-tile-aca1ef',
  track: 'a-running-track-tile-daf991',
}

const via = [
  [[13.4, 6.6, 24.2]],
  [[10, 5.65, 22], [15, 5.2, 15]],
  [[26, roomHeight, 9.1]],
  [[26, 5, 12.4], [19.1, 5, 16.8]],
  [[15.9, 5, 23.6], [15.5, 5.6, 29.6]],
  [[10.3, 5.5, 29.5], [10.8, 4.85, 25.5]],
]

async function addExtras(scene, place) {
  const loader = new GLTFLoader()
  const models = await Promise.all(Object.values(extraFiles).map(file => loader.loadAsync('/extras/' + file + '.glb')))
  const [lab, turf, track] = models.map(model => model.scene)
  for (const [index, stand] of place.of('bleacher-stand-run').entries()) {
    const copy = stand.clone()
    copy.position.set(2.8, 0.06, 38 + index)
    copy.rotation.y += Math.PI
    scene.add(copy)
  }
  lab.position.set(26.4, 0.88, 3.2)
  scene.add(lab)
  for (const x of [5, 9, 13]) {
    for (const z of [36, 40]) {
      const tile = turf.clone()
      tile.position.set(x, 0.015, z)
      scene.add(tile)
    }
    const strip = track.clone()
    strip.rotation.y = Math.PI / 2
    strip.position.set(x, 0.015, 44)
    scene.add(strip)
  }
}

export async function createCampus(canvas, marker, stops) {
  const kitModule = kitFolder + 'kit.mjs'
  const stageModule = kitFolder + 'stage.mjs'
  const [{ buildKit }, { stage }] = await Promise.all([
    import(/* @vite-ignore */ kitModule),
    import(/* @vite-ignore */ stageModule),
  ])
  const smallScreen = matchMedia('(max-width: 760px)')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !smallScreen.matches })
  try {
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(56, 1, 0.06, 200)
    const place = await buildKit({ folder: kitFolder, people: 'none', keep: ['bleacher-stand-run'] })
    scene.add(place.group)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(350, 350),
      new THREE.MeshStandardMaterial({ color: '#8c9870', roughness: 1 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.set(17, -0.07, 18)
    scene.add(floor)
    const fieldBase = new THREE.Mesh(
      new THREE.BoxGeometry(12.25, 0.06, 12.6),
      new THREE.MeshStandardMaterial({ color: '#7c9565', roughness: 1 }),
    )
    fieldBase.position.set(9, -0.02, 39.9)
    scene.add(fieldBase)
    await addExtras(scene, place)
    const look = stage(renderer, scene, { time: 'golden', toneMapping: 'none', shadowMap: 1024, shadowSpan: 42 })
    renderer.shadowMap.type = THREE.PCFShadowMap
    look.shadows(scene)
    look.ground(place)
    floor.receiveShadow = true
    renderer.shadowMap.autoUpdate = false

    const vector = coords => new THREE.Vector3(...coords)
    const target = vector(stops[0].lookAt)
    const initialPosition = vector(stops[0].position)
    const markerPoint = new THREE.Vector3()
    const projection = new THREE.Vector3()
    let activeStop = 0
    let animating = false
    let lost = false

    function draw() {
      if (lost) return
      camera.lookAt(target)
      camera.updateMatrixWorld()
      renderer.render(scene, camera)
      if (animating) return
      projection.copy(markerPoint).project(camera)
      marker.hidden = projection.z > 1 || Math.abs(projection.x) > 1 || Math.abs(projection.y) > 1
      marker.style.left = `${(projection.x + 1) * 50}%`
      marker.style.top = `${(1 - projection.y) * 50}%`
    }

    function resize() {
      const { clientWidth: width, clientHeight: height } = canvas.parentElement
      if (!width || !height || lost) return
      camera.aspect = width / height
      camera.fov = smallScreen.matches ? 61 : 55
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(devicePixelRatio, smallScreen.matches ? 1 : 1.5))
      renderer.setSize(width, height, false)
      draw()
    }

    function arrive(index) {
      activeStop = index
      const stop = stops[index]
      camera.position.copy(vector(stop.position))
      target.copy(vector(stop.lookAt))
      const anchor = place.where(stop.kitPart).find(point => {
        return Math.hypot(point.x - target.x, point.z - target.z) < 6
      })
      markerPoint.copy(target)
      if (anchor && index !== 5) markerPoint.set(anchor.x, target.y, anchor.z)
      markerPoint.y += 0.3
      animating = false
      draw()
    }

    camera.position.copy(initialPosition)
    look.follow(new THREE.Object3D().translateX(16).translateZ(19))
    look.update()
    renderer.shadowMap.needsUpdate = true
    resize()
    arrive(0)
    const observer = new ResizeObserver(resize)
    observer.observe(canvas.parentElement)
    canvas.addEventListener('webglcontextlost', () => {
      lost = true
      observer.disconnect()
    }, { once: true })
    canvas.dataset.scene = 'ready'

    return {
      async move(from, to, reducedMotion) {
        if (reducedMotion || from === to || activeStop !== from || lost) {
          arrive(to)
          return
        }
        const forward = to === (from + 1) % stops.length
        const route = via[forward ? from : to]
        const middle = forward ? route : route.toReversed()
        const path = new THREE.CatmullRomCurve3([
          vector(stops[from].position), ...middle.map(vector), vector(stops[to].position),
        ])
        const startView = new THREE.Quaternion()
        const endView = new THREE.Quaternion()
        const pose = camera.clone()
        pose.position.copy(vector(stops[from].position))
        pose.lookAt(vector(stops[from].lookAt))
        startView.copy(pose.quaternion)
        pose.position.copy(vector(stops[to].position))
        pose.lookAt(vector(stops[to].lookAt))
        endView.copy(pose.quaternion)
        const viewDirection = new THREE.Vector3()
        const duration = Math.min(2400, 850 + path.getLength() * 48)
        marker.hidden = true
        animating = true

        await new Promise(resolve => {
          const start = performance.now()
          function tick(now) {
            const time = Math.min(1, (now - start) / duration)
            if (time === 1 || lost) {
              arrive(to)
              resolve()
              return
            }
            const amount = time * time * (3 - 2 * time)
            path.getPointAt(amount, camera.position)
            camera.quaternion.slerpQuaternions(startView, endView, amount)
            camera.getWorldDirection(viewDirection)
            target.copy(camera.position).add(viewDirection)
            draw()
            requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        })
      },
    }
  } catch (error) {
    renderer.dispose()
    throw error
  }
}
