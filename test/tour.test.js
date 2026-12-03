import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

test('the fifteen unique stops are in tour order and have valid camera coordinates', () => {
  const stops = JSON.parse(readFileSync(new URL('../src/waypoints.json', import.meta.url)))
  assert.deepEqual(stops.map(stop => stop.id), [
    'front-gate', 'chapel-hall', 'library', 'science-labs', 'llrh6',
    'ballard-west', 'north-residences', 'ballard-north', 'mssd', 'kdes',
    'carlin-hall', 'hanson-upper', 'clerc-hall', 'ely-center', 'hotchkiss-field',
  ])
  assert.deepEqual(stops.map(stop => stop.order), Array.from({ length: 15 }, (_, index) => index + 1))
  for (const stop of stops) {
    for (const vector of [stop.position, stop.lookAt]) {
      assert.equal(vector.length, 3)
      assert.ok(vector.every(Number.isFinite))
    }
    assert.ok(stop.description && stop.durationSec > 0)
    assert.ok(stop.photo && (stop.quickLink || stop.kitPart))
  }
})

test('navigation allows reverse travel and loops only at the last stop', async () => {
  const { nextStop } = await import('../src/tour.js')
  assert.equal(nextStop(0, -1, 15), 0)
  assert.equal(nextStop(1, -1, 15), 0)
  assert.equal(nextStop(13, 1, 15), 14)
  assert.equal(nextStop(14, 1, 15), 0)
})

test('tour targets follow the mapped campus geometry', () => {
  const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)))
  const map = read('../src/campus-map.json')
  const stops = read('../src/waypoints.json').filter(stop => !stop.quickLink)
  const ids = [
    'front-gate', '296967397', '273612483', '273385332', '273610149', '273613680', '273613857',
    '296967714', '296967922', '296967395', '273385536', '273611455', '62208223',
  ]
  const mapped = ids.map(id => map.landmarks[id])
  assert.ok(map.buildings.length >= 30)
  assert.ok(map.paths.some(path => path.name === 'Lincoln Circle'))
  for (const [index, stop] of stops.entries()) {
    const [x, , z] = stop.lookAt
    const [east, south] = mapped[index]
    assert.ok(Math.hypot(x - east, z - south) < 6, stop.id)
  }
  const [gate, chapel, library, science] = mapped
  const [ely, field] = mapped.slice(-2)
  assert.ok(gate[1] > chapel[1] && chapel[1] > library[1] && library[1] > science[1])
  assert.ok(ely[1] > library[1] && field[0] > library[0] && field[0] > science[0])
})

test('lidar represents the rise toward the north residence halls and Plaza Dining', async () => {
  const { elevationAt } = await import('../src/terrain.js')
  assert.ok(Math.abs(elevationAt(-66, 224) - 20.4) < 1)
  assert.ok(elevationAt(97, -235) > elevationAt(162, -130) + 4)
  assert.ok(elevationAt(214, -244) > elevationAt(143, -174) + 1)
})

test('Hanson Plaza spans a lower garage approach and an upper dining level', async () => {
  const { garages, diningDeck, gradeAt } = await import('../src/terrain.js')
  const hanson = garages.find(garage => garage.id === 'hanson')
  assert.ok(hanson.decks.at(-1) - hanson.decks[0] >= 3)
  assert.equal(hanson.decks.at(-1), diningDeck)
  assert.ok(gradeAt(...hanson.center) < diningDeck - 3)
  const fieldHouse = garages.find(garage => garage.id === 'field-house')
  assert.equal(fieldHouse.decks.length, 2)
  assert.ok(garages.some(garage => garage.id === 'sixth-street'))
})

test('new flyovers preserve the reverse route and can be generated for adjacent stops', async () => {
  const { cameraLeg } = await import('../src/tour.js')
  const [from, to] = JSON.parse(readFileSync(new URL('../src/waypoints.json', import.meta.url)))
    .filter(stop => ['kdes', 'carlin-hall'].includes(stop.id))
  const points = cameraLeg(from, to)
  assert.ok(points.length > 2)
  assert.deepEqual(points[0], from.position)
  assert.deepEqual(points.at(-1), to.position)
  assert.ok(points.slice(1, -1).every(([, height]) => height >= Math.max(from.position[1], to.position[1])))
  assert.deepEqual(cameraLeg(to, from), points.toReversed())
})

test('Field House parking nestles against the grade behind the building', async () => {
  const { garages, groundAt, gradeAt, garagePoint } = await import('../src/terrain.js')
  const garage = garages.find(garage => garage.id === 'field-house')
  assert.ok(garage.buried)
  const [lower, surface] = garage.decks
  assert.ok(Math.abs(surface - groundAt(...garage.center)) < 1)
  assert.ok(lower < surface - 2.5)
  assert.ok(gradeAt(...garage.center) > surface - 1)
  const portal = garagePoint(garage, garage.width / 2 + 3, garage.portalZ)
  assert.ok(gradeAt(...portal) < surface - 1.4)
})

test('KDES parking follows the school at the upper deck elevation', async () => {
  const { garages, groundAt, gradeAt, garagePoint } = await import('../src/terrain.js')
  const garage = garages.find(garage => garage.id === 'kdes')
  const [lower, surface] = garage.decks
  assert.ok(garage.width >= 110 && garage.length <= 23)
  const west = garagePoint(garage, -garage.width / 2, 0)
  const east = garagePoint(garage, garage.width / 2, 0)
  assert.ok(west[0] < 350 && east[0] > 450 && east[1] < west[1] - 40)
  assert.ok(lower < surface - 2.5)
  assert.ok(Math.abs(surface - groundAt(...garage.center)) < 0.5)
  assert.ok(gradeAt(...garage.center) > surface - 0.5)
})
