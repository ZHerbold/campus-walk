export function nextStop(index, direction, count) {
  return direction < 0 ? Math.max(0, index - 1) : (index + 1) % count
}

const campusTurns = {
  'front-gate:chapel-hall': [[-79, 32, 215], [-108, 37, 191]],
  'chapel-hall:library': [[-100, 62, 108], [-30, 77, 50]],
  'library:science-labs': [[38, 70, -13], [19, 71, -51]],
  'ely-center:hotchkiss-field': [[17, 58, 174], [88, 74, 144]],
  'hotchkiss-field:front-gate': [[117, 75, 231], [32, 54, 280], [-48, 32, 272]],
}

export function cameraLeg(from, to) {
  const forward = campusTurns[from.id + ':' + to.id]
  const backward = campusTurns[to.id + ':' + from.id]
  const [x, y, z] = from.position
  const [endX, endY, endZ] = to.position
  const height = Math.max(y, endY, 48) + 8
  const middle = forward ?? backward?.toReversed() ?? [0.33, 0.67].map(t => [
    x + (endX - x) * t,
    height,
    z + (endZ - z) * t,
  ])
  return [from.position, ...middle, to.position]
}
