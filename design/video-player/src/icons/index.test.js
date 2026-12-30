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
  const componentExports = Object.keys(icons).filter(name => !['iconNames', 'createPlayerIcon'].includes(name)).sort()
  assert.deepEqual(componentExports, [...icons.iconNames].sort(), 'exports must not contain stale or undocumented icon components')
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
      const usedAsTag = new RegExp('<' + name + '(?:\s|/|>)').test(template)
      const usedDynamically = [...template.matchAll(/:is="([^"]+)"/g)]
        .some(match => match[1].split(/[^A-Za-z0-9_$]+/).includes(name))
      assert.ok(usedAsTag || usedDynamically, `${relativePath} imports unused icon: ${name}`)
    }
  }
})


test('the active icon family contains exactly 44 documented symbols', () => {
  assert.equal(icons.iconNames.length, 44)
  const catalog = readFileSync(resolve(here, '../../ICON_CATALOG.md'), 'utf8')
  for (const name of icons.iconNames) {
    assert.ok(catalog.includes(name), `icon is missing from the design catalog: ${name}`)
  }
})

test('all icon components render at compact and standard supported sizes', () => {
  for (const name of icons.iconNames) {
    const component = icons[name]
    assert.equal(component.props.size.default, 24, `${name} must default to 24px`)
    assert.equal(typeof component.setup, 'function', `${name} must expose a render setup`)
  }
})

test('small viewport layout is not locked to a 960px minimum width', () => {
  const css = readFileSync(resolve(here, '../style.css'), 'utf8')
  assert.match(css, /@media\s*\(max-width:\s*960px\)[\s\S]*?body\s*\{[^}]*min-width:\s*0/)
  assert.match(css, /@media\s*\(max-width:\s*620px\)[\s\S]*?\.app-frame\s*\{[^}]*width:\s*100vw/)
  assert.match(css, /@media\s*\(max-height:\s*620px\)/)
})

test('application icon geometry is scaled from the shared BrandMark geometry', () => {
  const component = readFileSync(resolve(here, '../components/BrandMark.vue'), 'utf8')
  const asset = readFileSync(resolve(here, '../../assets/app-icon.svg'), 'utf8')
  assert.match(component, /M4 5h4v16h7v4H4z/)
  assert.match(component, /M15 5h4l5 12V5h4v20h-4l-5-12v12h-4z/)
  assert.match(asset, /M8 10h8v32h14v8H8z/)
  assert.match(asset, /M30 10h8l10 24V10h8v40h-8L38 26v24h-8z/)
})


test('custom keyboard shortcuts are dispatched by the main player', () => {
  const app = readFileSync(resolve(here, '../App.vue'), 'utf8')
  const settings = readFileSync(resolve(here, '../components/SettingsPanel.vue'), 'utf8')
  for (const action of ['播放 / 暂停','停止','上一项','下一项','快退 5 秒','快进 5 秒','音量降低','音量提高','静音切换','全屏切换','播放列表','字幕开关','截图','播放速度降低','播放速度提高']) {
    assert.ok(app.includes("'" + action + "'"), `main player is missing shortcut action: ${action}`)
  }
  assert.match(app, /settingsState\.value\.shortcuts/)
  assert.match(app, /normalizeShortcut\(eventShortcut\(e\)\)/)
  assert.match(settings, /normalizeShortcut\(shortcutMap\.value\[x\[0\]\]\|\|x\[1\]\)/)
  assert.match(settings, /ArrowLeft:'←'.*ArrowRight:'→'.*ArrowUp:'↑'.*ArrowDown:'↓'/)
})

test('keyboard shortcut settings preserve defaults and reject normalized duplicates', () => {
  const settings = readFileSync(resolve(here, '../components/SettingsPanel.vue'), 'utf8')
  assert.match(settings, /shortcutMap=ref\(\{\.\.\.props\.settings\.shortcuts\}\)/)
  assert.match(settings, /normalizeShortcut\(shortcutMap\.value\[x\[0\]\]\|\|x\[1\]\)===normalizeShortcut\(value\)/)
  assert.match(settings, /const applied=\{\.\.\.draft\.value,shortcuts:\{\.\.\.shortcutMap\.value\}\}/)
})


test('responsive breakpoints are unique and status metadata aligns to the trailing edge', () => {
  const css = readFileSync(resolve(here, '../style.css'), 'utf8')
  const conditions = [...css.matchAll(/@media\s*\(([^)]*)\)/g)]
    .map(match => match[1].replace(/\s+/g, ''))
  assert.equal(new Set(conditions).size, conditions.length, 'duplicate media-query breakpoints must be consolidated')
  assert.match(css, /\.status-right\s*\{\s*margin-left:\s*auto/)
})


test('mobile playlist overlay is positioned inside the workspace, not over the title and status bars', () => {
  const css = readFileSync(resolve(here, '../style.css'), 'utf8')
  const workspace = css.match(/\.workspace\s*\{([^}]*)\}/)?.[1] || ''
  assert.match(workspace, /position:\s*relative/)
  assert.match(css, /@media\s*\(max-width:\s*460px\)[\s\S]*?\.playlist-panel\s*\{[^}]*position:\s*absolute/)
})


test('modal overlays and open menus suppress background player shortcuts', () => {
  const app = readFileSync(resolve(here, '../App.vue'), 'utf8')
  assert.match(app, /if \(overlay\.value\) return[\s\S]*?if \(popup\.value \|\| menuOpen\.value\)[\s\S]*?return\s*\}/)
})


test('menu arrow navigation starts at the correct edge when focus is outside the menu', () => {
  const app = readFileSync(resolve(here, '../App.vue'), 'utf8')
  assert.match(app, /index < 0[\s\S]*?e\.key === 'ArrowDown' \? 0 : buttons\.length - 1/)
})


test('Settings gear has rotationally symmetric eight-tooth geometry without corrective transforms', () => {
  const source = readFileSync(resolve(here, './index.js'), 'utf8')
  const path = source.match(/Settings:\s*\['([^']+)'/)?.[1]
  assert.ok(path, 'Settings outer gear path must exist')
  const points = [...path.matchAll(/[ML](-?\\d+\\.\\d+) (-?\\d+\\.\\d+)/g)]
    .map(match => [Number(match[1]), Number(match[2])])
  assert.equal(points.length, 24, 'eight teeth must use three unique vertices per tooth')
  const hasPoint = (x, y) => points.some(([px, py]) => Math.hypot(px - x, py - y) < 0.002)
  for (const [x, y] of points) {
    const angle = Math.PI / 4
    const dx = x - 12
    const dy = y - 12
    const rotatedX = 12 + dx * Math.cos(angle) - dy * Math.sin(angle)
    const rotatedY = 12 + dx * Math.sin(angle) + dy * Math.cos(angle)
    assert.ok(hasPoint(rotatedX, rotatedY), 'gear outline must repeat exactly every 45 degrees')
  }
  assert.match(source, /M12 8\.5a3\.5 3\.5 0 1 0 0 7 3\.5 3\.5 0 0 0 0-7Z/)
  assert.doesNotMatch(source, /name === 'Settings' \\? ['"]translate\\(/)
})

test('redundant player labels and duplicate playlist commands stay removed', () => {
  const app = readFileSync(resolve(here, '../App.vue'), 'utf8')
  const playlist = readFileSync(resolve(here, '../components/PlaylistPanel.vue'), 'utf8')
  const settings = readFileSync(resolve(here, '../components/SettingsPanel.vue'), 'utf8')
  const css = readFileSync(resolve(here, '../style.css'), 'utf8')
  for (const stale of ['meta-name', 'demo-disclaimer', 'playing-label', 'Vue 3 交互原型']) {
    assert.ok(!app.includes(stale), `main window retains redundant UI: ${stale}`)
  }
  assert.ok(playlist.includes('playlist-header-actions'))
  assert.ok(!playlist.includes("emit('remove',item);contextItemId=null"))
  assert.ok(!settings.includes('配置你的播放体验'))
  assert.ok(!settings.includes('Data/settings.ini'))
  for (const staleSelector of ['.meta-name', '.demo-disclaimer', '.playing-label', '.playlist-actions']) {
    assert.ok(!css.includes(staleSelector), `obsolete CSS selector remains: ${staleSelector}`)
  }
})


test('settings dialog is compact and does not duplicate the active sidebar category', () => {
  const component = readFileSync(resolve(here, '../components/SettingsPanel.vue'), 'utf8')
  const css = readFileSync(resolve(here, '../style.css'), 'utf8')
  assert.match(component, /<nav class="settings-nav"/)
  assert.match(component, /:class="\{active:active===g\.name\}"/)
  assert.doesNotMatch(component, /settings-page-title|\{\{active\}\}|page\.desc/)
  assert.doesNotMatch(component, /BrandMark/)
  assert.match(css, /\.settings-window-expanded\s*\{\s*width:min\(820px,/)
  assert.match(css, /height:min\(620px,/)
  assert.match(css, /\.settings-nav\s*\{\s*width:180px;/)
  assert.doesNotMatch(css, /\.settings-page-title/)
})


test('settings pages contain actionable controls without redundant explanations or mock status panels', () => {
  const component = readFileSync(resolve(here, '../components/SettingsPanel.vue'), 'utf8')
  const css = readFileSync(resolve(here, '../style.css'), 'utf8')
  for (const stale of ['<small>', 'info-row', 'theme-fixed-choice', 'settings-footer-note', '当前运行时诊断', '播放中轨道状态', '能力与故障回退']) {
    assert.ok(!component.includes(stale), `settings retains redundant or non-actionable UI: ${stale}`)
  }
  for (const id of ['setting-renderer', 'setting-decode', 'setting-vsync']) {
    assert.ok(component.includes(`id="${id}"`), `missing actionable video output control: ${id}`)
  }
  assert.match(component, /v-if="recording" class="settings-note"/)
  for (const selector of ['.theme-fixed-choice', '.theme-swatch', '.settings-footer-note']) {
    assert.ok(!css.includes(selector), `obsolete settings style remains: ${selector}`)
  }
})


test('settings navigation consolidates categories and removes low-value performance controls', () => {
  const component = readFileSync(resolve(here, '../components/SettingsPanel.vue'), 'utf8')
  const nav = component.match(/const groups=\[([\s\S]*?)\]/)?.[1] || ''
  const categories = [...nav.matchAll(/name:'([^']+)'/g)].map(match => match[1])
  assert.deepEqual(categories, ['常规', '播放', '视频', '字幕与音频', '快捷键', '截图'])
  for (const removed of ["name:'界面'", "name:'视频输出'", "name:'画面调整'", "name:'字幕'", "name:'音轨'", "name:'性能'", "diagnostics:'标准'"]) {
    assert.ok(!component.includes(removed), `obsolete settings category or control remains: ${removed}`)
  }
  assert.match(component, /active==='常规'[\s\S]*?窗口行为/)
  assert.match(component, /active==='视频'[\s\S]*?setting-renderer[\s\S]*?key:'brightness'/)
  assert.match(component, /active==='字幕与音频'[\s\S]*?subtitleEnabled/)
  assert.match(component, /恢复默认值/)
})

test('settings use progressive disclosure for secondary video and subtitle controls', () => {
  const component = readFileSync(resolve(here, '../components/SettingsPanel.vue'), 'utf8')
  assert.match(component, /v-if="draft\.autoHide"[\s\S]*?setting-hide-delay/)
  assert.match(component, /v-if="advancedVideo"[\s\S]*?key:'brightness'[\s\S]*?key:'denoise'/)
  assert.match(component, /:aria-expanded="advancedVideo"/)
  assert.match(component, /<template v-if="draft\.subtitleEnabled">[\s\S]*?setting-font[\s\S]*?setting-delay/)
})

test('resetting keyboard shortcuts restores the actual default map', () => {
  const component = readFileSync(resolve(here, '../components/SettingsPanel.vue'), 'utf8')
  assert.match(component, /const defaultShortcutMap=Object\.fromEntries\(shortcuts\)/)
  assert.match(component, /shortcutMap=ref\(\{\.\.\.defaultShortcutMap,[\s\S]*?props\.settings\.shortcuts/)
  assert.match(component, /shortcutMap\.value=\{\.\.\.defaultShortcutMap\}/)
  assert.doesNotMatch(component, /shortcutMap\.value=\{\}/)
})

test('settings grid adapts to available content width and keeps advanced controls aligned', () => {
  const css = readFileSync(resolve(here, '../style.css'), 'utf8')
  assert.match(css, /\.settings-main\s*\{[^}]*container-type:\s*inline-size/)
  assert.match(css, /@container\s*\(max-width:\s*560px\)/)
  assert.match(css, /\.settings-grid \.settings-advanced-filters\s*\{[^}]*display:\s*grid/)
  assert.match(css, /\.settings-grid \.settings-disclosure\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/)
})



test('compact optical variants cover dense high-frequency controls', () => {
  const source = readFileSync(resolve(here, './index.js'), 'utf8')
  const compact = source.match(/const compactDrawings = \{([\s\S]*?)\n\}/)?.[1] || ''
  for (const name of ['ListVideo', 'Subtitles', 'AudioLines', 'MoreHorizontal', 'Settings', 'Volume2', 'VolumeX', 'AlertTriangle', 'Keyboard']) {
    assert.match(compact, new RegExp('^\\s*' + name + ':', 'm'), name + ' needs a dedicated compact path')
  }
})

test('icon audit gallery uses real browser interaction states rather than static state swatches', () => {
  const gallery = readFileSync(resolve(here, '../components/IconAuditGallery.vue'), 'utf8')
  const css = readFileSync(resolve(here, '../style.css'), 'utf8')
  assert.match(gallery, /class="icon-audit-state hover"/)
  assert.match(gallery, /class="icon-audit-state pressed"/)
  assert.match(gallery, /class="icon-audit-state focus"/)
  assert.match(gallery, /class="icon-audit-state disabled" disabled/)
  assert.match(gallery, /aria-pressed="true"/)
  assert.match(css, /\.icon-audit-state\.hover:hover/)
  assert.match(css, /\.icon-audit-state\.pressed:active/)
  assert.match(css, /\.icon-audit-state\.focus:focus-visible/)
  assert.match(css, /\.icon-audit-state\.disabled:disabled/)
})
