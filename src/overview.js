import campus from './campus-map.json'
import { garages } from './terrain.js'

export function drawOverview(canvas, stops, active, detail) {
  const context = canvas.getContext('2d')
  if (!context) return
  const { width, height } = canvas
  const left = -400
  const top = -610
  const scale = (width - 20) / 980
  const point = ([x, z]) => [(x - left) * scale + 10, (z - top) * scale + 10]

  function path(points, fill, stroke, lineWidth = 1) {
    context.beginPath()
    for (const coordinate of points) context.lineTo(...point(coordinate))
    if (fill) {
      context.closePath()
      context.fillStyle = fill
      context.fill()
    }
    if (stroke) {
      context.strokeStyle = stroke
      context.lineWidth = lineWidth
      context.stroke()
    }
  }

  context.fillStyle = '#e9e5d8'
  context.fillRect(0, 0, width, height)
  path(campus.boundary, '#c4cbaa', '#91a17f', 1.4)
  for (const road of campus.paths) {
    path(road.points, null, road.walk ? '#e9e3ce' : '#a7a297', road.walk ? 0.7 : 1.4)
  }
  for (const { footprint, style } of campus.buildings) {
    path(footprint, style === 'historic' ? '#927666' : '#7c8277')
  }
  for (const { footprint } of campus.pitches) path(footprint, '#73936d')

  const targets = stops.map(({ lookAt: [x, , z] }) => [x, z])
  const route = [...targets, targets[0]]
  context.setLineDash([4, 4])
  path(route, null, '#243e43', 1.4)
  context.setLineDash([])
  for (const garage of garages) {
    const [x, y] = point(garage.center)
    context.fillStyle = detail?.id === garage.id ? '#e8b66f' : '#57677f'
    context.fillRect(x - 4, y - 4, 8, 8)
    context.fillStyle = detail?.id === garage.id ? '#142c34' : 'white'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.font = 'bold 7px system-ui'
    context.fillText('P', x, y)
  }
  const markStop = (index, current) => {
    const [x, y] = point(targets[index])
    context.beginPath()
    context.arc(x, y, current ? 9 : 5.5, 0, Math.PI * 2)
    context.fillStyle = current ? '#e8b66f' : '#243e43'
    context.fill()
    context.fillStyle = current ? '#142c34' : '#fff8e9'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.font = current ? 'bold 9px system-ui' : 'bold 7px system-ui'
    context.fillText(String(index + 1), x, y)
  }
  for (let index = 0; index < targets.length; index++) {
    if (index !== active || detail) markStop(index, false)
  }
  if (!detail) markStop(active, true)
  context.fillStyle = '#243e43'
  context.font = 'bold 12px system-ui'
  context.fillText('↑ N', width - 22, 17)
}
