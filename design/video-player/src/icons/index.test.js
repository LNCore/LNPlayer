import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import * as icons from './index.js'

const here = dirname(fileURLToPath(import.meta.url))
const vueFiles = [
  '../App.vue',
  '../components/PlaylistPanel.vue',
  '../components/SettingsPanel.vue',
  '../components/DesignOverlays.vue',
  '../components/IconAuditGallery.vue'
]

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

test('Vue templates only reference registered icons imported by their SFC', () => {
  for (const relativePath of vueFiles) {
    const source = readFileSync(resolve(here, relativePath), 'utf8')
    const templateStart = source.indexOf('<template>')
    const templateEnd = source.lastIndexOf('</template>')
    const template = templateStart >= 0 && templateEnd > templateStart
      ? source.slice(templateStart + '<template>'.length, templateEnd)
      : ''
    const importBlocks = [...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*icons\/index\.js['"]/g)]
    const imported = new Set(importBlocks.flatMap(match =>
      match[1].split(',').map(value => value.trim()).filter(Boolean)
    ))
    const referenced = new Set([
      ...[...template.matchAll(/<([A-Z][A-Za-z0-9]*)\b/g)].map(match => match[1]),
      ...[...template.matchAll(/:is="([^"]+)"/g)].flatMap(match =>
        match[1].split(/[^A-Za-z0-9_$]+/).filter(token => /^[A-Z][A-Za-z0-9]*$/.test(token))
      )
    ])
    for (const name of referenced) {
      if (!icons.iconNames.includes(name)) continue
      assert.ok(imported.has(name), `${relativePath} references ${name} without importing it`)
    }
  }
})


test('CSS does not override the icon component optical stroke calculation', () => {
  const css = readFileSync(resolve(here, '../style.css'), 'utf8')
  const iconRule = css.match(/\.ln-icon\s*\{([^}]*)\}/)?.[1] || ''
  assert.doesNotMatch(iconRule, /stroke-width\s*:/)
})

test('about dialog uses the shared BrandMark instead of a text glyph', () => {
  const source = readFileSync(resolve(here, '../components/DesignOverlays.vue'), 'utf8')
  assert.match(source, /import BrandMark from ['"]\.\/BrandMark\.vue['"]/)
  assert.match(source, /class="design-about-mark"><BrandMark/)
  assert.doesNotMatch(source, /class="design-about-mark">L</)
})


test('window minimize glyph is a single non-overlapping baseline slot', () => {
  const source = readFileSync(resolve(here, './index.js'), 'utf8')
  assert.match(source, /WindowMinimize:\s*\['M6\.5 15\.5v2h11v-2'\]/)
  assert.doesNotMatch(source, /WindowMinimize:\s*\['M5\.5 15\.5h13'/)
})


test('icon imports used by audited Vue templates are not stale', () => {
  for (const relativePath of vueFiles) {
    const source = readFileSync(resolve(here, relativePath), 'utf8')
    const templateStart = source.indexOf('<template>')
    const templateEnd = source.lastIndexOf('</template>')
    const template = templateStart >= 0 && templateEnd > templateStart
      ? source.slice(templateStart + '<template>'.length, templateEnd)
      : ''
    const importBlocks = [...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*icons\/index\.js['"]/g)]
    const imported = importBlocks.flatMap(match =>
      match[1].split(',').map(value => value.trim()).filter(Boolean)
    )
    for (const name of imported) {
      if (!icons.iconNames.includes(name)) continue
      const usedAsTag = new RegExp('<' + name + '(?:\\s|/|>)').test(template)
      const usedDynamically = [...template.matchAll(/:is="([^"]+)"/g)]
        .some(match => match[1].split(/[^A-Za-z0-9_$]+/).includes(name))
      assert.ok(usedAsTag || usedDynamically, `${relativePath} imports unused icon: ${name}`)
    }
  }
})
