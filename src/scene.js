import * as THREE from 'three'
import { buildMappedCampus } from './campus.js'
import { gradeAt } from './terrain.js'

const via = [
  [[-79, 32, 215], [-108, 37, 191]],
  [[-100, 62, 108], [-30, 77, 50]],
  [[38, 70, -13], [19, 71, -51]],
  [[18, 71, -19], [-15, 70, 78]],
  [[17, 58, 174], [88, 74, 144]],
  [[117, 75, 231], [32, 54, 280], [-48, 32, 272]],
]

export async function createCampus(canvas, marker, stops) {
  const stageModule = '/kit/university/stage.mjs'
  const { stage } = await import(/* @vite-ignore */ stageModule)
  const smallScreen = matchMedia('(max-width: 760px)')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !smallScreen.matches })
  try {
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(56, 1, 0.3, 1800)
    scene.add(await buildMappedCampus())
    const look = stage(renderer, scene, {
      time: 'golden', toneMapping: 'none', shadowMap: 2048, shadowSpan: 400, far: 1500, fog: false,
    })
    renderer.shadowMap.type = THREE.PCFShadowMap
    look.shadows(scene)
    renderer.shadowMap.autoUpdate = false

    const vector = ([x, y, z]) => new THREE.Vector3(x, y + gradeAt(x, z), z)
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

    function setCamera(stop) {
      camera.position.copy(vector(stop.position))
      target.copy(vector(stop.lookAt))
      markerPoint.copy(target)
      markerPoint.y += 0.3
      animating = false
      draw()
    }

    function arrive(index) {
      activeStop = index
      setCamera(stops[index])
    }

    camera.position.copy(initialPosition)
    look.follow(new THREE.Object3D().translateX(55).translateZ(48))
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
      inspect(detail) {
        activeStop = -1
        setCamera(detail)
      },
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
        const duration = Math.min(3300, 1100 + path.getLength() * 7)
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
