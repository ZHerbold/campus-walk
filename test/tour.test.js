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
