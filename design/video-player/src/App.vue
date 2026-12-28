<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize, Minimize,
  ListVideo, Subtitles, AudioLines, Settings, MoreHorizontal, ChevronDown,
  FolderOpen, MonitorPlay, PictureInPicture2, Repeat, Shuffle, X, Check,
  Captions, SlidersHorizontal, Gauge, Info, RotateCcw, MousePointer2, Film
} from 'lucide-vue-next'
import PlaylistPanel from './components/PlaylistPanel.vue'
import SettingsPanel from './components/SettingsPanel.vue'

const items = [
  { name:'沿海公路 · 4K 演示片', resolution:'3840×2160', size:'1.82 GB', duration:'08:42' },
  { name:'山谷晨雾 · 自然风光', resolution:'2560×1440', size:'946 MB', duration:'12:16' },
  { name:'城市夜景 · 延时摄影', resolution:'1920×1080', size:'624 MB', duration:'06:38' },
  { name:'海岸线 · 航拍素材', resolution:'3840×2160', size:'2.14 GB', duration:'14:52' },
  { name:'建筑光影 · 视觉测试', resolution:'1920×1080', size:'512 MB', duration:'09:50' }
]
const current = ref(0), playing = ref(false), muted = ref(false), volume = ref(68), progress = ref(36)
const playlistOpen = ref(true), settingsOpen = ref(false), menuOpen = ref(false), submenu = ref('')
const popup = ref(''), osd = ref(''), fullscreen = ref(false), repeatMode = ref('off')
let osdTimer
const currentItem = computed(() => items[current.value])
const elapsed = computed(() => formatTime(Math.round(522 * progress.value / 100)))
function formatTime(seconds) { return [Math.floor(seconds/3600), Math.floor(seconds%3600/60), seconds%60].map((v,i)=>i===0&&v===0?null:String(v).padStart(2,'0')).filter(v=>v!==null).join(':') }
function showOsd(text) { osd.value=text; clearTimeout(osdTimer); osdTimer=setTimeout(()=>osd.value='',1450) }
function togglePlay() { playing.value=!playing.value; showOsd(playing.value?'播放':'暂停') }
function selectItem(i) { current.value=i; progress.value=0; playing.value=true; showOsd('切换视频') }
function seek(e) { progress.value=Number(e.target.value); showOsd('定位到 '+elapsed.value) }
function setVolume(e) { volume.value=Number(e.target.value); muted.value=volume.value===0 }
function toggleMute() { muted.value=!muted.value; showOsd(muted.value?'静音':'音量 '+volume.value+'%') }
function toggleFullscreen() { fullscreen.value=!fullscreen.value; showOsd(fullscreen.value?'全屏':'退出全屏') }
function openPopup(name) { popup.value=popup.value===name?'':name; menuOpen.value=false }
function closeTransient() { popup.value=''; menuOpen.value=false; submenu.value='' }
function onKey(e) {
  if (e.target?.tagName==='INPUT' || e.target?.tagName==='SELECT') return
  if (e.key==='Escape') { closeTransient(); if(settingsOpen.value) settingsOpen.value=false; else if(fullscreen.value) fullscreen.value=false }
  if (e.code==='Space') { e.preventDefault(); togglePlay() }
  if (e.key.toLowerCase()==='f') toggleFullscreen()
  if (e.key.toLowerCase()==='m') toggleMute()
  if (e.key==='ArrowRight') { progress.value=Math.min(100,progress.value+2); showOsd('快进') }
  if (e.key==='ArrowLeft') { progress.value=Math.max(0,progress.value-2); showOsd('快退') }
}
onMounted(()=>window.addEventListener('keydown',onKey))
onBeforeUnmount(()=>{window.removeEventListener('keydown',onKey);clearTimeout(osdTimer)})
</script>

<template>
  <main class="desktop-shell" :class="{ 'is-fullscreen': fullscreen }" @click="closeTransient">
    <header class="titlebar">
      <div class="brand-lockup"><span class="brand-symbol"><Play :size="13" fill="white"/></span><strong>LNPlayer</strong><span class="title-divider"></span><span class="window-media-title">{{ currentItem.name }}</span></div>
      <div class="title-actions"><button class="title-action" title="打开文件"><FolderOpen :size="16"/></button><button class="title-action" title="设置" @click.stop="settingsOpen=true"><Settings :size="16"/></button><span class="window-controls"><button aria-label="最小化">—</button><button aria-label="最大化">□</button><button class="close-window" aria-label="关闭">×</button></span></div>
    </header>
    <section class="player-workspace">
      <section class="video-stage" @contextmenu.prevent.stop="menuOpen=!menuOpen;popup=''">
        <div class="video-art" aria-label="视频画面示意">
          <div class="scene-sky"></div><div class="scene-sun"></div><div class="scene-cloud cloud-one"></div><div class="scene-cloud cloud-two"></div>
          <div class="mountain mountain-back"></div><div class="mountain mountain-mid"></div><div class="mountain mountain-front"></div><div class="scene-water"></div><div class="scene-reflection"></div>
          <div class="scene-grain"></div>
        </div>
        <div class="video-vignette"></div>
        <div class="video-top-meta"><span class="video-tag">4K UHD</span><span class="video-tag hdr">HDR</span><span class="video-meta-name">{{ currentItem.name }}</span></div>
        <div v-if="!playing" class="center-play"><button class="hero-play" @click.stop="togglePlay" aria-label="播放"><Play :size="27" fill="white"/></button></div>
        <div v-if="osd" class="osd-message"><span>{{ osd }}</span></div>
        <div class="video-watermark">LNPLAYER <span>VIDEO PREVIEW</span></div>
        <div v-if="menuOpen" class="context-menu" @click.stop>
          <button @click="togglePlay"><component :is="playing?Pause:Play" :size="15"/>{{ playing?'暂停':'播放' }}<kbd>Space</kbd></button>
          <button @mouseenter="submenu='ratio'"><MonitorPlay :size="15"/>画面比例 <span class="menu-arrow">›</span></button>
          <div v-if="submenu==='ratio'" class="context-submenu"><button @click="showOsd('画面比例：自动')">自动 <Check :size="13"/></button><button @click="showOsd('画面比例：16:9')">16:9</button><button @click="showOsd('画面比例：4:3')">4:3</button><button @click="showOsd('画面比例：铺满')">铺满</button></div>
          <button @mouseenter="submenu='subtitle'"><Captions :size="15"/>字幕 <span class="menu-arrow">›</span></button>
          <div v-if="submenu==='subtitle'" class="context-submenu"><button @click="showOsd('字幕：关闭')">关闭</button><button @click="showOsd('字幕：中文')">中文 <Check :size="13"/></button><button @click="showOsd('字幕：English')">English</button></div>
          <button @mouseenter="submenu='audio'"><AudioLines :size="15"/>音轨 <span class="menu-arrow">›</span></button>
          <div v-if="submenu==='audio'" class="context-submenu"><button @click="showOsd('音轨：默认')">默认音轨 <Check :size="13"/></button><button @click="showOsd('音轨：立体声')">立体声</button></div>
          <div class="menu-separator"></div><button @click="playlistOpen=!playlistOpen"><ListVideo :size="15"/>播放列表</button><button @click="settingsOpen=true"><Settings :size="15"/>播放器设置</button>
        </div>
        <div class="control-dock" @click.stop>
          <div class="timeline-row"><span class="timecode">{{ elapsed }}</span><input class="timeline" type="range" min="0" max="100" :value="progress" :style="{ '--progress': progress+'%' }" @input="seek"/><span class="timecode total-time">08:42</span></div>
          <div class="control-row">
            <div class="control-cluster left-controls">
              <button class="control-icon" title="上一条" @click="selectItem((current+items.length-1)%items.length)"><SkipBack :size="18"/></button>
              <button class="main-play" :title="playing?'暂停':'播放'" @click="togglePlay"><component :is="playing?Pause:Play" :size="19" fill="currentColor"/></button>
              <button class="control-icon" title="下一条" @click="selectItem((current+1)%items.length)"><SkipForward :size="18"/></button>
              <button class="control-icon secondary-control" title="循环模式" @click="repeatMode=repeatMode==='off'?'all':repeatMode==='all'?'one':'off';showOsd('循环：'+(repeatMode==='off'?'关闭':repeatMode==='all'?'列表循环':'单个循环'))"><Repeat :size="17" :class="{ 'active-icon':repeatMode!=='off' }"/></button>
            </div>
            <div class="control-cluster center-controls"><span class="now-playing">{{ currentItem.name }}</span></div>
            <div class="control-cluster right-controls">
              <div class="volume-control"><button class="control-icon" @click="toggleMute" :title="muted?'取消静音':'静音'"><component :is="muted?VolumeX:Volume2" :size="18"/></button><input aria-label="音量" type="range" min="0" max="100" :value="muted?0:volume" @input="setVolume" class="volume-range"/><span class="volume-value">{{ muted?0:volume }}%</span></div>
              <div class="control-pop-wrap"><button class="control-icon" title="字幕" @click="openPopup('subtitle')"><Subtitles :size="18"/></button><div v-if="popup==='subtitle'" class="mini-popover"><b>字幕</b><button @click="showOsd('字幕：关闭');closeTransient()">关闭</button><button @click="showOsd('字幕：中文');closeTransient()">中文（默认）</button><button @click="showOsd('字幕：English');closeTransient()">English</button></div></div>
              <div class="control-pop-wrap"><button class="control-icon" title="音轨" @click="openPopup('audio')"><AudioLines :size="18"/></button><div v-if="popup==='audio'" class="mini-popover"><b>音轨</b><button @click="showOsd('音轨：默认');closeTransient()">默认音轨</button><button @click="showOsd('音轨：立体声');closeTransient()">立体声</button></div></div>
              <div class="control-pop-wrap"><button class="control-icon" title="播放速度" @click="openPopup('speed')"><Gauge :size="18"/></button><div v-if="popup==='speed'" class="mini-popover"><b>播放速度</b><button v-for="speed in ['0.5×','0.75×','正常','1.25×','1.5×','2×']" @click="showOsd('播放速度：'+speed);closeTransient()">{{ speed }}</button></div></div>
              <button class="control-icon" title="播放列表" :class="{ 'active-control':playlistOpen }" @click="playlistOpen=!playlistOpen"><ListVideo :size="18"/></button>
              <button class="control-icon" title="更多选项" @click="openPopup('more')"><MoreHorizontal :size="19"/></button>
              <button class="control-icon" title="全屏" @click="toggleFullscreen"><component :is="fullscreen?Minimize:Maximize" :size="18"/></button>
            </div>
          </div>
        </div>
      </section>
      <PlaylistPanel :items="items" :current="current" :collapsed="!playlistOpen" @select="selectItem" @close="playlistOpen=false"/>
    </section>
    <footer class="statusbar"><div><span class="status-dot"></span> 就绪 <span class="status-separator">|</span> 本地播放模式</div><div><span>H.265</span><span class="status-separator">·</span><span>3840 × 2160</span><span class="status-separator">·</span><span>23.976 FPS</span><span class="status-separator">·</span><span>立体声</span></div></footer>
    <div v-if="popup==='more'" class="more-popover" @click.stop><button @click="showOsd('画面截图');closeTransient()">截图 <kbd>Ctrl+S</kbd></button><button @click="showOsd('画面比例：自动');closeTransient()">画面比例</button><button @click="settingsOpen=true;closeTransient()">更多设置</button></div>
    <SettingsPanel v-if="settingsOpen" @close="settingsOpen=false"/>
  </main>
</template>