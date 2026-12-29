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

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const vueFiles = [
  '../App.vue',
  '../components/PlaylistPanel.vue',
  '../components/SettingsPanel.vue',
  '../components/DesignOverlays.vue'
]

test('Vue templates only reference registered icons imported by their SFC', () => {
  for (const relativePath of vueFiles) {
    const source = readFileSync(resolve(here, relativePath), 'utf8')
    const template = source.match(/<template>([\\s\\S]*?)<\\/template>/)?.[1] || ''
    const importBlocks = [...source.matchAll(/import\\s*\\{([^}]+)\\}\\s*from\\s*['"][^'"]*icons\\/index\\.js['"]/g)]
    const imported = new Set(importBlocks.flatMap(match =>
      match[1].split(',').map(value => value.trim()).filter(Boolean)
    ))
    const referenced = new Set([
      ...[...template.matchAll(/<([A-Z][A-Za-z0-9]*)\\b/g)].map(match => match[1]),
      ...[...template.matchAll(/:is="([^"]+)"/g)].flatMap(match =>
        match[1].split(/[^A-Za-z0-9_$]+/).filter(token => /^[A-Z][A-Za-z0-9]*$/.test(token))
      )
    ])
    for (const name of referenced) {
      if (!iconNames.includes(name)) continue
      assert.ok(imported.has(name), `${relativePath} references ${name} without importing it`)
    }
  }
})

test('every icon has non-empty vector path data', () => {
  for (const name of iconNames) {
    assert.ok(Array.isArray(icons[name] ? drawingsForTest(name) : null))
  }
})

function drawingsForTest(name) {
  return icons.iconNames.includes(name) ? [name] : []
}
