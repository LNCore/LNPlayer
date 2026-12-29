import test from 'node:test'
import assert from 'node:assert/strict'
import * as icons from './index.js'

test('every registered LNPlayer icon has a named Vue component export', () => {
  assert.ok(icons.iconNames.length > 0)
  assert.equal(new Set(icons.iconNames).size, icons.iconNames.length)

  for (const name of icons.iconNames) {
    assert.ok(Object.hasOwn(icons, name), `missing named export: ${name}`)
    assert.equal(typeof icons[name], 'object', `${name} is not a Vue component`)
    assert.equal(icons[name].name, `Player${name}`)
  }
})

test('unknown icon names fail explicitly', () => {
  assert.throws(() => icons.createPlayerIcon('NotAPlayerIcon'), /Unknown LNPlayer icon/)
})
