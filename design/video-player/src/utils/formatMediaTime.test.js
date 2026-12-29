import test from 'node:test'
import assert from 'node:assert/strict'
import { formatMediaTime } from './formatMediaTime.js'

test('formats media durations below one hour', () => {
  assert.equal(formatMediaTime(0), '00:00')
  assert.equal(formatMediaTime(7), '00:07')
  assert.equal(formatMediaTime(59), '00:59')
  assert.equal(formatMediaTime(60), '01:00')
  assert.equal(formatMediaTime(3599), '59:59')
})

test('formats media durations with hours', () => {
  assert.equal(formatMediaTime(3600), '01:00:00')
  assert.equal(formatMediaTime(3661), '01:01:01')
  assert.equal(formatMediaTime(360000), '100:00:00')
})

test('normalizes invalid, negative, and fractional input', () => {
  assert.equal(formatMediaTime(-1), '00:00')
  assert.equal(formatMediaTime(12.9), '00:12')
  assert.equal(formatMediaTime(Number.NaN), '00:00')
  assert.equal(formatMediaTime(Number.POSITIVE_INFINITY), '00:00')
  assert.equal(formatMediaTime('not-a-duration'), '00:00')
})
