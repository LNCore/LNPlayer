<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { X, Search, iconNames, createPlayerIcon } from '../icons/index.js'
import BrandMark from './BrandMark.vue'

const emit = defineEmits(['close'])
const sizes = [14, 16, 18, 20, 24, 32]
const query = ref('')
const searchInput = ref(null)
let previousFocus = null
const entries = [...iconNames.map(name => ({ name, component: createPlayerIcon(name) })), { name: 'BrandMark', component: BrandMark }]
onMounted(() => {
  previousFocus = document.activeElement
  nextTick(() => searchInput.value?.focus())
})
onBeforeUnmount(() => nextTick(() => previousFocus?.focus?.()))
function trapTab(event) {
  if (event.key !== 'Tab') return
  const nodes = [...event.currentTarget.querySelectorAll('button:not(:disabled), input:not(:disabled)')]
    .filter(node => node.getClientRects().length)
  if (!nodes.length) return
  const first = nodes[0], last = nodes[nodes.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
const filteredEntries = computed(() => {
  const term = query.value.trim().toLocaleLowerCase()
  return term ? entries.filter(item => item.name.toLocaleLowerCase().includes(term)) : entries
})
</script>

<template>
  <div class="icon-audit-backdrop" role="presentation" @click.self="emit('close')">
    <section class="icon-audit-window" role="dialog" aria-modal="true" aria-labelledby="icon-audit-title" @keydown="trapTab">
      <header class="icon-audit-header">
        <div>
          <span class="icon-audit-kicker">LNPLAYER · DESIGN SYSTEM</span>
          <h2 id="icon-audit-title">原创图标审查</h2>
          <p>检查 14–32px 显示尺寸与真实按钮交互状态；品牌标识单独列出。</p>
        </div>
        <button class="icon-audit-close" aria-label="关闭图标审查" @click="emit('close')"><X :size="18" /></button>
      </header>
      <div class="icon-audit-toolbar">
        <label class="icon-audit-search">
          <Search :size="16" />
          <input ref="searchInput" v-model="query" type="search" placeholder="按图标名称筛选" aria-label="按图标名称筛选" />
        </label>
        <span>{{ filteredEntries.length }} / {{ entries.length }} 个图标</span>
      </div>
      <div class="icon-audit-grid">
        <article v-for="item in filteredEntries" :key="item.name" class="icon-audit-card">
          <header><strong>{{ item.name }}</strong><code>24 × 24</code></header>
          <div class="icon-audit-size-row">
            <span v-for="size in sizes" :key="size" class="icon-audit-size">
              <component :is="item.component" :size="size" />
              <small>{{ size }}</small>
            </span>
          </div>
          <div class="icon-audit-state-row" :aria-label="item.name + ' 交互状态预览'">
            <button type="button" class="icon-audit-state light" :aria-label="item.name + ' 默认状态'"><component :is="item.component" :size="18" />默认</button>
            <button type="button" class="icon-audit-state hover" :aria-label="item.name + ' 悬停状态'"><component :is="item.component" :size="18" />悬停</button>
            <button type="button" class="icon-audit-state pressed" :aria-label="item.name + ' 按压状态'"><component :is="item.component" :size="18" />按压</button>
            <button type="button" class="icon-audit-state focus" :aria-label="item.name + ' 键盘焦点状态'"><component :is="item.component" :size="18" />焦点</button>
            <button type="button" class="icon-audit-state disabled" disabled :aria-label="item.name + ' 禁用状态'"><component :is="item.component" :size="18" />禁用</button>
            <button type="button" class="icon-audit-state dark" :aria-label="item.name + ' 深色表面状态'"><component :is="item.component" :size="18" />深色</button>
            <button type="button" class="icon-audit-state selected" aria-pressed="true" :aria-label="item.name + ' 选中状态'"><component :is="item.component" :size="18" />选中</button>
          </div>
        </article>
      </div>
      <footer class="icon-audit-footer">
        <span>预览基准：24×24 母版 · 光学描边补偿 · 交互状态 · 6 档尺寸</span>
        <button @click="emit('close')">完成审查</button>
      </footer>
    </section>
  </div>
</template>
