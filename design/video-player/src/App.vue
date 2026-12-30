<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { formatMediaTime } from './utils/formatMediaTime.js'
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
  ListVideo, Subtitles, AudioLines, Settings, MoreHorizontal, FolderOpen,
  Repeat, X, Check, Gauge, Film, Info, Camera, FileVideo, AlertTriangle,
  Maximize, Restore, Minimize, WindowMinimize, WindowMaximize, WindowClose, Ratio, RotateCw
} from './icons/index.js'
import BrandMark from './components/BrandMark.vue'
import PlaylistPanel from './components/PlaylistPanel.vue'
import SettingsPanel from './components/SettingsPanel.vue'
import DesignOverlays from './components/DesignOverlays.vue'
const IconAuditGallery = import.meta.env.DEV
  ? defineAsyncComponent(() => import('./components/IconAuditGallery.vue'))
  : null

const isDesignPreview = import.meta.env.DEV
const demoItems = [
  { id: 1, name: '沿海公路 · 4K 演示片', resolution: '3840 × 2160', duration: 522, size: '1.82 GB', codec: 'H.265', fps: '23.976', demo: true },
  { id: 2, name: '山谷晨雾 · 自然风光', resolution: '2560 × 1440', duration: 736, size: '946 MB', codec: 'H.264', fps: '25', demo: true },
  { id: 3, name: '城市夜景 · 延时摄影', resolution: '1920 × 1080', duration: 398, size: '624 MB', codec: 'H.264', fps: '30', demo: true },
  { id: 4, name: '海岸线 · 航拍素材', resolution: '3840 × 2160', duration: 892, size: '2.14 GB', codec: 'H.265', fps: '29.97', demo: true }
]
const items = ref([])
const currentId = ref(null)
const current = computed(() => items.value.find(x => x.id === currentId.value) || null)
const playing = ref(false), progress = ref(0), volume = ref(68), muted = ref(false)
const playlistOpen = ref(true), settingsOpen = ref(false), fullscreen = ref(false), maximized = ref(false)
const menuOpen = ref(false), popup = ref(''), osd = ref(''), notice = ref(''), previewState = ref('empty'), overlay = ref(''), iconAuditOpen = ref(false)
const repeatMode = ref('off'), speed = ref('1.0×'), search = ref(''), autoNext = ref(true), settingsState = ref({})
const aspectRatio = ref('自动'), rotation = ref('0°'), lastAudibleVolume = ref(68), shuffleEnabled = ref(false)
const elapsed = computed(() => formatMediaTime(current.value ? Math.floor(current.value.duration * progress.value / 100) : 0))
const durationText = computed(() => formatMediaTime(current.value?.duration || 0))
const filteredItems = computed(() => items.value.filter(x => x.name.toLocaleLowerCase().includes(search.value.toLocaleLowerCase())))
let osdTimer, noticeTimer, playbackTimer
function feedback(message) { osd.value=message; clearTimeout(osdTimer); osdTimer=setTimeout(()=>osd.value='',1600) }
function notify(message) { notice.value=message; clearTimeout(noticeTimer); noticeTimer=setTimeout(()=>notice.value='',3200) }
function loadDemo() { items.value=[...demoItems]; currentId.value=1; progress.value=0; playing.value=false; previewState.value='ready'; feedback('已载入演示队列'); }
function loadMissingDemo(){items.value=[...demoItems.slice(0,3)];items.value[1]={...items.value[1],availability:'missing',missingReason:'原文件路径不可访问'};currentId.value=1;progress.value=0;playing.value=false;previewState.value='ready';feedback('已载入失效文件队列示例')}
function loadLongDemo(){items.value=Array.from({length:36},(_,i)=>({...demoItems[i%demoItems.length],id:i+1,name:`${demoItems[i%demoItems.length].name} · ${String(i+1).padStart(2,'0')}`}));currentId.value=1;progress.value=0;playing.value=false;previewState.value='ready';feedback('已载入 36 项长队列示例')}
function previewScenario(state) { if(state==='empty'){items.value=[];currentId.value=null;progress.value=0}else if(!current.value){loadDemo()} playing.value=false;previewState.value=state;closeTransient();feedback(({loading:'加载状态预览',buffering:'缓冲状态预览',error:'解码错误状态预览',noVideo:'无视频流状态预览',empty:'空播放器状态'}[state]||'状态预览')) }
function selectItem(item) { if(!item||item.availability==='missing'){notify('该文件不可用，请先重新定位文件。');return false} currentId.value=item.id; progress.value=0; playing.value=true; previewState.value='ready'; feedback('切换到演示视频');return true }
function nextItem({play=true}={}) { if(!items.value.length)return false;const index=items.value.findIndex(x=>x.id===currentId.value);if(index<0)return false;const playable=items.value.filter(x=>x.availability!=='missing'&&x.id!==currentId.value);if(shuffleEnabled.value&&playable.length){const candidate=playable[Math.floor(Math.random()*playable.length)];currentId.value=candidate.id;progress.value=0;playing.value=play;previewState.value='ready';if(play)feedback('随机切换到下一条演示视频');return true}if(repeatMode.value==='all'&&!playable.length){progress.value=0;playing.value=play;previewState.value='ready';if(play)feedback('列表循环');return true}let target=index+1;if(target>=items.value.length){if(repeatMode.value!=='all')return false;target=0}for(let checked=0;checked<items.value.length;checked++){const candidate=items.value[target];if(candidate?.availability!=='missing'){currentId.value=candidate.id;progress.value=0;playing.value=play;previewState.value='ready';if(play)feedback('切换到下一条演示视频');return true}target=(target+1)%items.value.length;if(target===index)break}notify('队列中没有可播放的下一项。');return false}
function previousItem() { if(!items.value.length)return false;const index=items.value.findIndex(x=>x.id===currentId.value);if(index<0)return false;const playableOther=items.value.some(x=>x.id!==currentId.value&&x.availability!=='missing');if(repeatMode.value==='all'&&!playableOther)return selectItem(current.value);let target=index-1;if(target<0){if(repeatMode.value!=='all')return false;target=items.value.length-1}for(let checked=0;checked<items.value.length;checked++){const candidate=items.value[target];if(candidate?.availability!=='missing')return selectItem(candidate);target=(target-1+items.value.length)%items.value.length;if(target===index)break}return false}
function seekBySeconds(delta) { if(!current.value)return; seek(Math.max(0,Math.min(100,progress.value+delta/current.value.duration*100))) }
function finishDemoPlayback() {
  const index=items.value.findIndex(x=>x.id===currentId.value)
  const hasNext=index>=0&&index<items.value.length-1
  if(repeatMode.value==='one'){progress.value=0;playing.value=true;feedback('单项循环');return}
  if(hasNext&&(autoNext.value||repeatMode.value==='all')){if(nextItem())return}
  if(!hasNext&&repeatMode.value==='all'&&items.value.length){const first=items.value.find(x=>x.availability!=='missing');if(first){currentId.value=first.id;progress.value=0;playing.value=true;previewState.value='ready';feedback('列表循环');return}}
  progress.value=100;playing.value=false;previewState.value='ended';feedback('演示视频播放结束')
}
function togglePlay() { if (!current.value) { notify('请先打开视频。'); return } if(progress.value>=100){progress.value=0;previewState.value='ready'} playing.value=!playing.value; feedback(playing.value?'播放':'暂停') }
function seek(value) { progress.value=Math.max(0,Math.min(100,Number(value)||0));if(progress.value>=100){playing.value=false;previewState.value='ended'}else if(previewState.value==='ended')previewState.value='ready';feedback('定位到 '+elapsed.value) }
function setVolume(value) { const next=Math.max(0,Math.min(100,Number(value)||0));volume.value=next;if(next>0){lastAudibleVolume.value=next;muted.value=false}else muted.value=true }
function toggleMute() { if(muted.value){if(volume.value===0)volume.value=lastAudibleVolume.value||68;muted.value=false}else muted.value=true;feedback(muted.value?'静音':'取消静音') }
function toggleFullscreen() { fullscreen.value=!fullscreen.value; maximized.value=false; feedback(fullscreen.value?'全屏预览':'退出全屏预览') }
function toggleMaximized() { maximized.value=!maximized.value; feedback(maximized.value?'最大化预览':'还原窗口预览') }
function closeTransient() { popup.value=''; menuOpen.value=false }
function openPopup(name) { popup.value=popup.value===name?'':name;menuOpen.value=false;if(popup.value)nextTick(()=>document.querySelector('.control-popover')?.querySelector('button')?.focus()) }
function removeItem(item) { const index=items.value.findIndex(x=>x.id===item.id);items.value=items.value.filter(x=>x.id!==item.id);if(currentId.value===item.id){const next=items.value.slice(Math.min(index,items.value.length)).find(x=>x.availability!=='missing')||[...items.value].reverse().find(x=>x.availability!=='missing');currentId.value=next?.id??null;progress.value=0;playing.value=false;previewState.value=currentId.value?'ready':'empty'} }
function moveItem(id,delta,visibleIds=items.value.map(x=>x.id)){const visibleIndex=visibleIds.indexOf(id),targetId=visibleIds[visibleIndex+delta];if(visibleIndex<0||targetId===undefined)return;const from=items.value.findIndex(x=>x.id===id),to=items.value.findIndex(x=>x.id===targetId);if(from<0||to<0)return;const next=[...items.value];[next[from],next[to]]=[next[to],next[from]];items.value=next}
function reorderItems(fromId,toId){if(fromId===toId)return;const from=items.value.findIndex(x=>x.id===fromId),to=items.value.findIndex(x=>x.id===toId);if(from<0||to<0)return;const next=[...items.value];const [moved]=next.splice(from,1);next.splice(to,0,moved);items.value=next}
function removeSelected(ids){if(!ids?.length)return;const removedCurrent=ids.includes(currentId.value);items.value=items.value.filter(x=>!ids.includes(x.id));if(removedCurrent){const next=items.value.find(x=>x.availability!=='missing');currentId.value=next?.id??null;progress.value=0;playing.value=false;previewState.value=currentId.value?'ready':'empty'}}
function clearQueue() { if(settingsState.value.confirmClear!==false){overlay.value='clearQueue';return}performClearQueue() }
function performClearQueue(){items.value=[];currentId.value=null;progress.value=0;playing.value=false;notify('演示队列已清空')}
function handleOverlayAction(action){if(action==='confirm-clear'){performClearQueue();overlay.value='';return}notify(action)}
function applySettings(settings) { settingsState.value={...settings};autoNext.value=settings.autoNext;speed.value=settings.speed||'1.0×';repeatMode.value=({'关闭':'off','列表循环':'all','单项循环':'one'})[settings.repeat]||'off';shuffleEnabled.value=Boolean(settings.shuffle);playlistOpen.value=settings.showPlaylist!==false; }
const defaultShortcuts = {
  '播放 / 暂停': 'Space', '停止': 'S', '上一项': 'Ctrl + ←', '下一项': 'Ctrl + →',
  '快退 5 秒': '←', '快进 5 秒': '→', '音量降低': '↓', '音量提高': '↑',
  '静音切换': 'M', '全屏切换': 'F', '播放列表': 'P', '字幕开关': 'V',
  '截图': 'Ctrl + Alt + S', '播放速度降低': '[', '播放速度提高': ']'
}
const shortcutActions = {
  '播放 / 暂停': () => togglePlay(),
  '停止': () => { playing.value = false; progress.value = 0; if (current.value) previewState.value = 'ready' },
  '上一项': () => previousItem(),
  '下一项': () => nextItem(),
  '快退 5 秒': () => seekBySeconds(-5),
  '快进 5 秒': () => seekBySeconds(5),
  '音量降低': () => setVolume(volume.value - 5),
  '音量提高': () => setVolume(volume.value + 5),
  '静音切换': () => toggleMute(),
  '全屏切换': () => toggleFullscreen(),
  '播放列表': () => { playlistOpen.value = !playlistOpen.value },
  '字幕开关': () => openPopup('subtitle'),
  '截图': () => { overlay.value = 'screenshot'; closeTransient() },
  '播放速度降低': () => changeSpeed(-1),
  '播放速度提高': () => changeSpeed(1),
}
const speedSteps = ['0.25×','0.5×','0.75×','1.0×','1.25×','1.5×','1.75×','2.0×','3.0×','4.0×']
function changeSpeed(direction) {
  const index = speedSteps.indexOf(speed.value)
  speed.value = speedSteps[Math.max(0, Math.min(speedSteps.length - 1, (index < 0 ? 3 : index) + direction))]
  feedback('演示速度：' + speed.value)
}
function normalizeShortcut(value) {
  return String(value || '').split('+').map(part => part.trim().toLocaleLowerCase()).join('+')
}
function shortcutFor(name) {
  return settingsState.value.shortcuts?.[name] || defaultShortcuts[name]
}
function eventShortcut(e) {
  const modifiers = []
  if (e.ctrlKey) modifiers.push('Ctrl')
  if (e.altKey) modifiers.push('Alt')
  if (e.shiftKey) modifiers.push('Shift')
  if (e.metaKey) modifiers.push('Win')
  const aliases = { ' ': 'Space', Escape: 'Esc', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' }
  const key = aliases[e.key] || (e.key.length === 1 ? e.key.toUpperCase() : e.key)
  return [...modifiers, key].join(' + ')
}
function onKey(e) {
  if (iconAuditOpen.value) {
    if (e.key === 'Escape') { iconAuditOpen.value = false; e.preventDefault() }
    return
  }
  if (settingsOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    if (overlay.value) overlay.value = ''
    else if (popup.value || menuOpen.value) closeTransient()
    else if (fullscreen.value) fullscreen.value = false
    return
  }
  if (overlay.value) return
  if (popup.value || menuOpen.value) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const root = document.querySelector('.stage-context, .control-popover')
      const buttons = [...(root?.querySelectorAll('button:not(:disabled)') || [])]
      if (buttons.length) {
        const index = buttons.indexOf(document.activeElement)
        const nextIndex = index < 0
          ? (e.key === 'ArrowDown' ? 0 : buttons.length - 1)
          : (index + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
        buttons[nextIndex].focus()
      }
      return
    }
    if (e.key === 'Enter' && document.activeElement?.tagName === 'BUTTON') {
      e.preventDefault()
      document.activeElement.click()
      return
    }
    return
  }
  if (e.target?.isContentEditable || ['INPUT','TEXTAREA','SELECT','BUTTON','A'].includes(e.target?.tagName)) return
  const pressed = normalizeShortcut(eventShortcut(e))
  const action = Object.entries(shortcutActions).find(([name]) => normalizeShortcut(shortcutFor(name)) === pressed)?.[1]
  if (!action || e.repeat) return
  e.preventDefault()
  action()
}
onMounted(()=>{window.addEventListener('keydown',onKey);playbackTimer=setInterval(()=>{if(!playing.value||!current.value)return;const rate=Number.parseFloat(speed.value)||1;const next=progress.value+(100/current.value.duration)*rate;if(next>=100)finishDemoPlayback();else progress.value=next},1000)})
onBeforeUnmount(()=>{window.removeEventListener('keydown',onKey);clearTimeout(osdTimer);clearTimeout(noticeTimer);clearInterval(playbackTimer)})
</script>

<template>
  <main class="app-frame"  :class="{ 'is-fullscreen': fullscreen, 'is-maximized': maximized }" @click="closeTransient">
    <header class="titlebar">
      <div class="brand-area"><span class="brand-mark"><BrandMark :size="16"/></span><strong>LNPlayer</strong><span class="title-separator"></span><span class="window-title">{{ current?.name || '视频播放器' }}</span><span v-if="current" class="preview-pill">演示数据</span></div>
      <div class="title-actions">
        <button v-if="isDesignPreview" class="title-button" aria-label="载入演示视频" title="载入演示视频" @click.stop="loadDemo"><FolderOpen :size="16"/></button>
        <button class="title-button" aria-label="打开设置" title="设置" @click.stop="settingsOpen=true"><Settings :size="16"/></button>
        <button class="title-button" aria-label="媒体信息" title="媒体信息" @click.stop="overlay='media'"><Info :size="16"/></button>
        <button v-if="isDesignPreview" class="title-button design-icon-audit-trigger" aria-label="打开原创图标审查" title="原创图标审查" @click.stop="iconAuditOpen=true">图标审查</button>
        <div v-if="isDesignPreview" class="popup-anchor design-preview-anchor"><button class="title-button design-preview-trigger" aria-label="打开设计状态预览" @click.stop="openPopup('states')">设计预览</button><div v-if="popup==='states'" class="control-popover more-menu design-state-menu" @click.stop><b>主窗口状态</b><button @click="previewScenario('empty')">空播放器</button><button @click="loadDemo();closeTransient()">正常播放队列</button><button @click="loadMissingDemo();closeTransient()">失效文件队列</button><button @click="loadLongDemo();closeTransient()">长列表（36 项）</button><button @click="previewScenario('loading')">正在加载</button><button @click="previewScenario('buffering')">正在缓冲</button><button @click="previewScenario('error')">解码失败</button><button @click="previewScenario('noVideo')">无视频流</button><button @click="previewScenario('deviceLost')">输出设备丢失</button><button @click="previewScenario('frozen')">画面冻结</button></div></div>
        <div class="window-buttons"><button aria-label="最小化窗口" title="最小化窗口" @click.stop="notify('最小化操作由 Qt 桌面窗口宿主执行。')"><WindowMinimize :size="16"/></button><button :aria-label="maximized?'还原窗口':'最大化窗口'" :title="maximized?'还原窗口':'最大化窗口'" @click.stop="toggleMaximized"><component :is="maximized?Restore:WindowMaximize" :size="16"/></button><button class="window-close" aria-label="关闭窗口" title="关闭窗口" @click.stop="notify('关闭操作由 Qt 桌面窗口宿主执行。')"><WindowClose :size="16"/></button></div>
      </div>
    </header>

    <section class="workspace">
      <section class="stage" @contextmenu.prevent.stop="menuOpen=!menuOpen;popup=''">
        <template v-if="current">
          <div class="demo-scene" aria-label="仅用于界面预览的示意视频画面">
            <div class="scene-horizon"></div><div class="scene-sun"></div><div class="scene-ridge ridge-back"></div><div class="scene-ridge ridge-mid"></div><div class="scene-ridge ridge-front"></div><div class="scene-lake"></div><div class="scene-reflection"></div>
          </div>
          <div class="stage-shade"></div>
          <div class="stage-meta"><span class="meta-chip">演示媒体</span><span class="meta-chip">{{ current.resolution }}</span><span class="meta-name">{{ current.name }}</span></div>
          <div class="demo-disclaimer"><Info :size="14"/> 演示画面与媒体参数，不代表真实解码输出</div>
          <div v-if="['loading','buffering','error','noVideo','deviceLost','frozen'].includes(previewState)" class="stage-state-overlay" :class="'state-'+previewState" role="status"><div class="state-card"><div v-if="previewState==='loading'||previewState==='buffering'" class="loading-spinner"></div><AlertTriangle v-else :size="24"/><strong>{{({loading:'正在打开视频',buffering:'正在缓冲',error:'无法播放此视频',noVideo:'未找到可播放的视频流',deviceLost:'视频输出设备不可用',frozen:'检测到画面停止更新'})[previewState]}}</strong><span>{{({loading:'正在读取媒体信息并初始化解码器。',buffering:'正在等待数据，当前媒体与播放队列已保留。',error:'文件可能已损坏，或当前编码格式不受支持。',noVideo:'该文件中没有可用的视频轨道。',deviceLost:'渲染设备可能已断开或重置。',frozen:'视频帧未继续更新，建议重新打开媒体或切换解码路径。'})[previewState]}}</span><div class="state-actions"><button v-if="previewState==='loading'||previewState==='buffering'" class="outline-button" @click.stop="previewScenario('ready')">取消</button><template v-else><button class="primary-button" @click.stop="previewScenario('ready');playing=true">重试</button><button class="outline-button" @click.stop="overlay='error'">查看详情</button><button class="outline-button" @click.stop="previewScenario('ready')">返回播放</button></template></div><small>设计状态预览 · 队列与当前媒体已保留</small></div></div>
          <div v-if="previewState==='ended'" class="playback-ended" role="status"><span class="ended-icon"><Check :size="24"/></span><strong>播放已结束</strong><span>{{ current.name }}</span><div><button class="primary-button" @click.stop="progress=0;previewState='ready';playing=true">重新播放</button><button class="outline-button" :disabled="!items.length" @click.stop="nextItem()">播放下一项</button></div></div>
          <button v-else-if="!playing" class="stage-play" aria-label="播放演示视频" @click.stop="togglePlay"><Play :size="24" fill="currentColor"/></button>
        </template>
        <div v-else-if="previewState==='loading' || previewState==='buffering'" class="empty-stage"><div class="loading-spinner"></div><h1>{{previewState==='loading'?'正在打开视频':'正在缓冲'}}</h1><p>{{previewState==='loading'?'正在读取媒体信息并初始化解码器':'网络/存储读取暂时跟不上播放进度，正在等待数据'}}</p><button class="outline-button" @click.stop="previewScenario('empty')">取消预览</button></div>
        <div v-else-if="['error','noVideo','deviceLost','frozen'].includes(previewState)" class="empty-stage" role="alert"><div class="error-symbol"><Info :size="24"/></div><h1>{{({error:'无法播放此视频',noVideo:'未找到可播放的视频流',deviceLost:'视频输出设备不可用',frozen:'检测到画面停止更新'})[previewState]}}</h1><p>{{({error:'文件可能已损坏，或当前编码格式不受支持。',noVideo:'该文件中没有可用的视频轨道。',deviceLost:'渲染设备可能已断开或重置。可尝试重新初始化输出设备。',frozen:'播放时钟仍在运行，但视频帧未继续更新。建议重新打开媒体或切换解码路径。'})[previewState]}}</p><div class="empty-actions"><button class="primary-button" @click.stop="loadDemo()"><Play :size="16" fill="currentColor"/> 重试</button><button class="outline-button" @click.stop="overlay='error'">查看详情</button><button class="outline-button" @click.stop="previewScenario('empty')">返回</button></div><span class="drop-hint">此为界面状态预览，不代表真实媒体检测结果</span></div>
        <div v-else class="empty-stage">
          <div class="empty-orbit"><div class="empty-screen"><Film :size="32"/></div><span class="orbit-dot"></span></div>
          <h1>让精彩，即刻开始</h1>
          <p>打开本地视频，或先载入演示场景预览播放器界面</p>
          <div class="empty-actions"><button class="primary-button" @click.stop="notify('请使用桌面版文件选择器打开视频。')"><FolderOpen :size="16"/> 打开视频</button><button class="outline-button" @click.stop="notify('请使用桌面版文件选择器选择视频文件夹。')"><FolderOpen :size="16"/> 打开文件夹</button></div>
          <span class="drop-hint"><FileVideo :size="16"/> Qt 桌面版本支持将视频文件拖放到此区域</span>
        </div>

        <div v-if="osd" class="osd-toast" role="status" aria-live="polite">{{ osd }}</div>
        <div v-if="menuOpen" class="stage-context" @click.stop>
          <button @click="togglePlay"><component :is="playing?Pause:Play" :size="16"/>{{ playing?'暂停':'播放' }}<kbd>Space</kbd></button>
          <button @click="playlistOpen=!playlistOpen"><ListVideo :size="16"/>播放列表</button>
          <button @click="openPopup('aspect')"><Ratio :size="16"/>画面比例</button>
          <button @click="openPopup('rotation')"><RotateCw :size="16"/>画面旋转</button>
          <button @click="openPopup('subtitle')"><Subtitles :size="16"/>字幕</button>
          <button @click="openPopup('audio')"><AudioLines :size="16"/>音轨</button>
          <button @click="overlay='screenshot'"><Camera :size="16"/>截图</button>
          <button @click="overlay='media'"><Info :size="16"/>媒体信息</button>
          <button @click="settingsOpen=true"><Settings :size="16"/>播放器设置</button>
        </div>

        <div class="control-dock" @click.stop>
          <div class="timeline-line">
            <span class="time-label">{{ elapsed }}</span>
            <input aria-label="播放进度" class="timeline" type="range" min="0" max="100" :value="progress" :disabled="!current" :style="{ '--value': progress+'%' }" @input="seek($event.target.value)"/>
            <span class="time-label">{{ durationText }}</span>
          </div>
          <div class="control-line">
            <div class="transport">
              <button class="control-button" title="上一条" aria-label="上一条" :disabled="!items.length" @click="previousItem"><SkipBack :size="18"/></button>
              <button class="play-button" :aria-label="playing?'暂停':'播放'" :title="playing?'暂停':'播放'" :disabled="!current" @click="togglePlay"><component :is="playing?Pause:Play" :size="18" fill="currentColor"/></button>
              <button class="control-button" title="下一条" aria-label="下一条" :disabled="!items.length" @click="nextItem()"><SkipForward :size="18"/></button>
              <button class="control-button optional-control" title="循环模式" :aria-label="'循环模式：'+({off:'关闭',all:'列表',one:'单个'}[repeatMode])" :aria-pressed="repeatMode!=='off'" @click="repeatMode=repeatMode==='off'?'all':repeatMode==='all'?'one':'off';feedback('循环：'+({off:'关闭',all:'列表',one:'单个'}[repeatMode]))"><Repeat :size="16" :class="{ 'is-active':repeatMode!=='off' }"/></button>
            </div>
            <div class="playing-label"><span class="playing-indicator" :class="{live:playing}"></span><span>{{ current?.name || '尚未载入视频' }}</span></div>
            <div class="utility-controls">
              <div class="volume-wrap"><button class="control-button" :aria-label="muted?'取消静音':'静音'" :title="muted?'取消静音':'静音'" @click="toggleMute"><component :is="muted?VolumeX:Volume2" :size="18"/></button><input aria-label="音量" class="volume-slider" type="range" min="0" max="100" :value="muted?0:volume" :style="{ '--value': (muted?0:volume)+'%' }" @input="setVolume($event.target.value)"/><span class="volume-number">{{ muted?0:volume }}%</span></div>
              <div class="popup-anchor"><button class="control-button" title="字幕" aria-label="字幕" @click="openPopup('subtitle')"><Subtitles :size="18"/></button><div v-if="popup==='subtitle'" class="control-popover"><b>字幕</b><button @click="feedback('演示：关闭字幕');closeTransient()">关闭</button><button @click="feedback('演示：默认字幕');closeTransient()">默认字幕（演示）</button><span class="popover-note">真实轨道由媒体文件提供</span></div></div>
              <div class="popup-anchor"><button class="control-button" title="音轨" aria-label="音轨" @click="openPopup('audio')"><AudioLines :size="18"/></button><div v-if="popup==='audio'" class="control-popover"><b>音轨</b><button @click="feedback('演示：默认音轨');closeTransient()">默认音轨（演示）</button><span class="popover-note">真实轨道由媒体文件提供</span></div></div>
              <div class="popup-anchor"><button class="control-button" title="播放速度" aria-label="播放速度" @click="openPopup('speed')"><Gauge :size="18"/></button><div v-if="popup==='speed'" class="control-popover"><b>播放速度</b><button v-for="v in ['0.25×','0.5×','0.75×','1.0×','1.25×','1.5×','1.75×','2.0×','3.0×','4.0×']" :key="v" @click="speed=v;feedback('演示速度：'+v);closeTransient()">{{ v }} <Check v-if="speed===v" :size="14"/></button></div></div>
              <button class="control-button" :class="{chosen:playlistOpen}" title="播放列表" aria-label="切换播放列表" :aria-pressed="playlistOpen" @click="playlistOpen=!playlistOpen"><ListVideo :size="18"/></button>
              <button class="control-button" title="更多选项" aria-label="更多选项" @click="openPopup('more')"><MoreHorizontal :size="18"/></button>
              <button class="control-button" title="全屏" :aria-label="fullscreen ? '退出全屏' : '进入全屏'" :aria-pressed="fullscreen" @click="toggleFullscreen"><component :is="fullscreen?Minimize:Maximize" :size="18"/></button>
              <div v-if="popup==='more'" class="control-popover more-menu"><b>画面与媒体</b><button @click="overlay='media';closeTransient()"><Film :size="14"/> 媒体信息</button><button @click="overlay='screenshot';closeTransient()"><Camera :size="14"/> 保存当前帧截图</button><button @click="openPopup('aspect')"><Ratio :size="14"/> 画面比例</button><button @click="openPopup('rotation')"><RotateCw :size="14"/> 画面旋转</button><b>播放列表</b><button @click="playlistOpen=!playlistOpen;closeTransient()"><ListVideo :size="14"/> {{playlistOpen?'隐藏':'显示'}}播放列表</button><button @click="overlay='relink';closeTransient()"><FileVideo :size="14"/> 重新定位失效文件</button><b>应用</b><button @click="settingsOpen=true;closeTransient()"><Settings :size="14"/> 播放器设置</button><button @click="overlay='about';closeTransient()"><Info :size="14"/> 关于 LNPlayer</button></div>
              <div v-if="popup==='aspect'" class="control-popover"><b>画面比例</b><button v-for="v in ['自动','16:9','4:3','21:9','铺满窗口']" :key="v" @click="aspectRatio=v;feedback('画面比例：'+v);closeTransient()">{{v}} <Check v-if="aspectRatio===v" :size="14"/></button></div>
              <div v-if="popup==='rotation'" class="control-popover"><b>画面旋转</b><button v-for="v in ['0°','90°','180°','270°']" :key="v" @click="rotation=v;feedback('画面旋转：'+v);closeTransient()">{{v}} <Check v-if="rotation===v" :size="14"/></button></div>
            </div>
          </div>
        </div>
      </section>

      <PlaylistPanel v-if="playlistOpen" :is-prototype="isDesignPreview" :items="filteredItems" :all-count="items.length" :total-duration="items.reduce((n,x)=>n+x.duration,0)" :current-id="currentId" :search="search" @update:search="search=$event" @select="selectItem" @remove="removeItem" @move="moveItem" @reorder="reorderItems" @remove-selected="removeSelected" @relink="overlay='relink'" @clear="clearQueue" @add-demo="loadDemo" @close="playlistOpen=false"/>
    </section>

    <footer class="statusbar"><span><span class="status-light"></span>{{ current ? (playing?'演示播放中':'已载入演示媒体') : '就绪' }}</span><span class="status-right">{{ current ? '媒体参数为演示数据' : '本地视频播放器' }} <span v-if="isDesignPreview" class="status-divider">·</span><span v-if="isDesignPreview">Vue 3 交互原型</span></span></footer>
    <div v-if="notice" class="notice-toast" role="status" aria-live="polite"><Info :size="16"/>{{ notice }}<button aria-label="关闭提示" @click="notice=''"><X :size="14"/></button></div>
    <IconAuditGallery v-if="iconAuditOpen" @close="iconAuditOpen=false"/>
    <SettingsPanel v-if="settingsOpen" :is-prototype="isDesignPreview" :auto-next="autoNext" :settings="settingsState" @update:auto-next="autoNext=$event" @apply="applySettings" @close="settingsOpen=false"/>
    <DesignOverlays v-if="overlay" :is-prototype="isDesignPreview" :kind="overlay" :current="current" :queue-count="items.length" @close="overlay=''" @action="handleOverlayAction"/>
  </main>
</template>