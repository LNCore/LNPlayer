<script setup>
import { Search, ListVideo, MoreHorizontal, Play, Film, Clock3, FolderOpen, ChevronDown, X } from 'lucide-vue-next'
defineProps({ items: { type: Array, required: true }, current: { type: Number, required: true }, collapsed: Boolean })
const emit = defineEmits(['select', 'close'])
</script>

<template>
  <aside v-if="!collapsed" class="playlist-panel">
    <header class="panel-heading">
      <div><div class="panel-title">播放列表 <span class="count-pill">{{ items.length }}</span></div><div class="panel-subtitle">当前播放队列</div></div>
      <button class="icon-button light" aria-label="关闭播放列表" @click="emit('close')"><X :size="17"/></button>
    </header>
    <div class="playlist-toolbar">
      <button class="tool-chip active"><ListVideo :size="15"/> 当前列表</button>
      <button class="icon-button light" title="打开文件夹"><FolderOpen :size="17"/></button>
      <button class="icon-button light" title="更多操作"><MoreHorizontal :size="18"/></button>
    </div>
    <div class="playlist-search"><Search :size="15"/><input placeholder="搜索播放列表" aria-label="搜索播放列表"/></div>
    <div class="playlist-section-label"><span>正在播放</span><span>{{ current + 1 }} / {{ items.length }}</span></div>
    <div class="playlist-items">
      <button v-for="(item, index) in items" :key="item.name" class="playlist-item" :class="{ selected: current === index }" @click="emit('select', index)">
        <span class="item-thumb"><span class="thumb-shape"></span><Play v-if="current === index" :size="13" fill="currentColor"/></span>
        <span class="item-copy"><strong>{{ item.name }}</strong><small>{{ item.resolution }} · {{ item.size }}</small></span>
        <span class="item-duration">{{ item.duration }}</span>
      </button>
    </div>
    <footer class="playlist-footer"><span><Film :size="14"/> 本地视频</span><span><Clock3 :size="14"/> 总时长 01:42:18</span></footer>
  </aside>
</template>