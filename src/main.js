import stops from './waypoints.json'
import { details } from './campus-details.js'
import { drawOverview } from './overview.js'
import { nextStop } from './tour.js'
import './style.css'

const byId = id => document.getElementById(id)
const back = byId('back')
const next = byId('next')
const photo = byId('photo')
const frame = byId('photo-frame')
const sceneImage = byId('scene-image')
const status = byId('scene-status')
const canvas = byId('campus')
const marker = byId('marker')
const detailPicker = byId('campus-detail')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let current = 0
let moving = false
let scene

for (const detail of details) {
  detailPicker.add(new Option(detail.title, detail.id))
}

for (const stop of stops) {
  const item = document.createElement('li')
  item.setAttribute('aria-label', stop.title)
  item.title = stop.title
  byId('route').append(item)
}

function showStop() {
  const detail = details.find(item => item.id === detailPicker.value)
  const stop = detail || stops[current]
  const image = detail ? `/stops/detail-${detail.id}.jpg` : stop.photo
  drawOverview(byId('overview-map'), stops, current, detail)
  byId('count').textContent = detail ? 'Campus details' : `${String(stop.order).padStart(2, '0')} / ${String(stops.length).padStart(2, '0')}`
  byId('category').textContent = stop.category
  byId('stop-title').textContent = stop.title
  byId('description').textContent = stop.description
  byId('source').textContent = stop.sourceLabel
  byId('source').href = stop.sourceUrl
  frame.hidden = !image
  if (image) photo.src = image
  sceneImage.style.backgroundImage = image ? `url("${image}")` : ''
  back.disabled = current === 0
  next.textContent = current === stops.length - 1 ? 'Return to Main Gate' : 'Next stop'
  Array.from(byId('route').children).forEach((item, index) => {
    item.classList.toggle('visited', index < current)
    if (index === current) item.setAttribute('aria-current', 'step')
    else item.removeAttribute('aria-current')
  })
}

async function navigate(direction) {
  const destination = nextStop(current, direction, stops.length)
  if (moving || destination === current) return
  moving = true
  detailPicker.value = ''
  detailPicker.disabled = true
  back.setAttribute('aria-disabled', 'true')
  next.setAttribute('aria-disabled', 'true')
  try {
    await scene?.move(current, destination, reducedMotion.matches)
  } finally {
    current = destination
    moving = false
    detailPicker.disabled = false
    back.removeAttribute('aria-disabled')
    next.removeAttribute('aria-disabled')
    showStop()
    if (direction < 0 && current === 0 && document.activeElement === back) next.focus()
  }
}

detailPicker.addEventListener('change', () => {
  const detail = details.find(item => item.id === detailPicker.value)
  if (detail) scene?.inspect(detail)
  else scene?.move(current, current, true)
  showStop()
})
back.addEventListener('click', () => navigate(-1))
next.addEventListener('click', () => navigate(1))
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  if (event.target.closest('input, textarea, select, [contenteditable]')) return
  event.preventDefault()
  navigate(event.key === 'ArrowLeft' ? -1 : 1)
})
photo.addEventListener('error', () => { frame.hidden = true })
canvas.addEventListener('webglcontextlost', () => {
  canvas.hidden = true
  marker.hidden = true
  status.hidden = false
  status.textContent = '3D is unavailable. Continue with the illustrated tour.'
  scene = undefined
})

showStop()
try {
  const { createCampus } = await import('./scene.js')
  scene = await createCampus(canvas, marker, stops)
  const detail = details.find(item => item.id === detailPicker.value)
  if (detail) scene.inspect(detail)
  else await scene.move(0, current, true)
  canvas.hidden = false
  status.hidden = true
} catch (error) {
  console.warn('Campus scene could not load', error)
  status.textContent = '3D is unavailable. Continue with the illustrated tour.'
}
