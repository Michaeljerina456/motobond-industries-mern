import test from 'node:test'
import assert from 'node:assert/strict'
import { finiteNumber, nextLength } from '../server/src/lib/inventoryMath.js'

test('100 metres minus 35 metres equals 65 metres', () => {
  assert.equal(nextLength(100, 100, 35), 65)
})

test('rejects overcuts, negative values, zero, non-numeric and non-finite inputs', () => {
  for (const value of [101, -1, 0, NaN, Infinity, '35', null]) {
    assert.throws(() => nextLength(100, 100, value))
  }
})

test('preserves precision and validates adjustment limits', () => {
  assert.equal(nextLength(100, 65, 0.125), 64.875)
  assert.equal(nextLength(100, 65, 35, true), 100)
  assert.throws(() => nextLength(100, 65, 36, true))
  assert.equal(finiteNumber(0, 'Price'), 0)
})
