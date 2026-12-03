import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

test('the six unique stops are in tour order and have valid camera coordinates', () => {
  const stops = JSON.parse(readFileSync(new URL('../src/waypoints.json', import.meta.url)))
  assert.deepEqual(stops.map(stop => stop.id), [
    'front-gate', 'chapel-hall', 'library', 'science-labs', 'ely-center', 'hotchkiss-field',
  ])
  assert.deepEqual(stops.map(stop => stop.order), [1, 2, 3, 4, 5, 6])
  for (const stop of stops) {
    for (const vector of [stop.position, stop.lookAt]) {
      assert.equal(vector.length, 3)
      assert.ok(vector.every(Number.isFinite))
    }
    assert.ok(stop.kitPart && stop.description && stop.durationSec > 0)
  }
})

test('navigation allows reverse travel and loops only at the last stop', async () => {
  const { nextStop } = await import('../src/tour.js')
  assert.equal(nextStop(0, -1, 6), 0)
  assert.equal(nextStop(1, -1, 6), 0)
  assert.equal(nextStop(4, 1, 6), 5)
  assert.equal(nextStop(5, 1, 6), 0)
})

test('tour targets follow the mapped campus geometry', () => {
  const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)))
  const map = read('../src/campus-map.json')
  const stops = read('../src/waypoints.json')
  const ids = ['front-gate', '296967397', '273612483', '273385332', '273611455', '62208223']
  const mapped = ids.map(id => map.landmarks[id])
  assert.ok(map.buildings.length >= 30)
  assert.ok(map.paths.some(path => path.name === 'Lincoln Circle'))
  for (const [index, stop] of stops.entries()) {
    const [x, , z] = stop.lookAt
    const [east, south] = mapped[index]
    assert.ok(Math.hypot(x - east, z - south) < 6, stop.id)
  }
  const [gate, chapel, library, science, ely, field] = mapped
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
