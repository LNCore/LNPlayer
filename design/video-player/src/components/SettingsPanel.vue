<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import BrandMark from './BrandMark.vue'
import { X, Check, Monitor, SlidersHorizontal, Captions, AudioLines, Keyboard, Gauge, PlayCircle, Palette, Camera, Settings2, Info, Search, RotateCcw } from '../icons/index.js'

const props=defineProps({autoNext:{type:Boolean,default:true},settings:{type:Object,default:()=>({})},isPrototype:{type:Boolean,default:false}})
const emit=defineEmits(['close','update:auto-next','apply'])
const groups=[
  {name:'常规',icon:Settings2,desc:'启动、文件关联与配置位置'},
  {name:'播放',icon:PlayCircle,desc:'播放行为、队列策略与默认速度'},
  {name:'界面',icon:Palette,desc:'窗口、控制栏、鼠标与外观'},
  {name:'视频输出',icon:Monitor,desc:'视频渲染路径与解码能力说明'},
  {name:'画面调整',icon:SlidersHorizontal,desc:'比例、缩放、旋转与图像滤镜'},
  {name:'字幕',icon:Captions,desc:'字幕加载、样式、位置与同步'},
  {name:'音轨',icon:AudioLines,desc:'视频内嵌音轨与声道偏好'},
  {name:'快捷键',icon:Keyboard,desc:'查看、搜索与编辑键盘映射'},
  {name:'截图',icon:Camera,desc:'截图格式、目录与文件命名'},
  {name:'性能',icon:Gauge,desc:'运行时诊断与性能信息'}
]
const defaults={
  rememberWindow:true,rememberPosition:true,autoNext:props.autoNext,openLastQueue:false,confirmClear:true,
  speed:'1.0×',repeat:'关闭',shuffle:false,rememberVolume:true,
  theme:'浅色 · 红白',showPlaylist:true,autoHide:true,autoHideDelay:'3 秒',alwaysOnTop:false,mouseWheel:'调节音量',doubleClick:'切换全屏',
  renderer:'Direct3D 11（Windows）',decode:'自动选择',vsync:'自动',
  aspect:'自动（保持原始比例）',customRatioW:16,customRatioH:9,scale:'适应窗口',rotation:'0°',brightness:0,contrast:0,saturation:0,hue:0,sharpen:0,denoise:0,grayscale:false,
  autoSubtitle:true,subtitleEnabled:true,subtitleFont:'Segoe UI',subtitleSize:'标准',subtitleColor:'白色',subtitlePosition:'底部',subtitleDelay:0,subtitleEncoding:'自动检测',
  preferredAudio:'自动选择',channel:'自动',audioLanguage:'跟随媒体首选语言',
  shortcutQuery:'',shotFormat:'PNG',shotDirectory:'Data/Screenshots',shotPattern:'{filename}_{timestamp}',shotQuality:92,
  diagnostics:'标准'
}
const draft=ref({...defaults,...props.settings,autoNext:props.settings.autoNext??props.autoNext})
const active=ref('常规'),dirty=ref(false),saved=ref(false),query=ref(''),discardConfirm=ref(false)
const dialogRef=ref(null)
let previousFocus=null
const page=computed(()=>groups.find(x=>x.name===active.value))
const shortcuts=[
 ['播放 / 暂停','Space'],['停止','S'],['上一项','Ctrl + ←'],['下一项','Ctrl + →'],['快退 5 秒','←'],['快进 5 秒','→'],
 ['音量降低','↓'],['音量提高','↑'],['静音切换','M'],['全屏切换','F'],['播放列表','P'],['字幕开关','V'],
 ['截图','Ctrl + Alt + S'],['播放速度降低','['],['播放速度提高',']'],['退出 / 关闭菜单','Esc']
]
const recording=ref(null),shortcutMap=ref({...props.settings.shortcuts}),shortcutConflict=ref('')
const filteredShortcuts=computed(()=>shortcuts.filter(x=>(x[0]+' '+(shortcutMap.value[x[0]]||x[1])).toLocaleLowerCase().includes(query.value.toLocaleLowerCase())))
function beginRecord(name){recording.value=name;shortcutConflict.value=''}
function normalizeShortcut(value){return String(value||'').split('+').map(part=>part.trim().toLocaleLowerCase()).join('+')}
function recordKey(e){
  if(!recording.value)return
  e.preventDefault();e.stopPropagation()
  if(['Control','Alt','Shift','Meta'].includes(e.key))return
  if(e.key==='Escape'){recording.value=null;return}
  const parts=[]
  if(e.ctrlKey)parts.push('Ctrl')
  if(e.altKey)parts.push('Alt')
  if(e.shiftKey)parts.push('Shift')
  if(e.metaKey)parts.push('Win')
  const aliases={' ':'Space',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Escape:'Esc'}
  const key=aliases[e.key]||(e.key.length===1?e.key.toUpperCase():e.key)
  parts.push(key)
  const value=parts.join(' + ')
  const conflict=shortcuts.find(x=>x[0]!==recording.value&&normalizeShortcut(shortcutMap.value[x[0]]||x[1])===normalizeShortcut(value))
  if(conflict){shortcutConflict.value='与「'+conflict[0]+'」冲突，请录制其他组合键。';return}
  shortcutMap.value={...shortcutMap.value,[recording.value]:value}
  recording.value=null;shortcutConflict.value='';changed()
}

function changed(){dirty.value=true;saved.value=false}
function set(key,value){draft.value[key]=value;changed()}
function apply(){const applied={...draft.value,shortcuts:{...shortcutMap.value}};emit('apply',applied);emit('update:auto-next',applied.autoNext);dirty.value=false;saved.value=true}
function reset(){
  if(active.value==='快捷键'){shortcutMap.value={};recording.value=null;shortcutConflict.value='';changed();return}
  const keys={
    '常规':['rememberWindow','rememberPosition','openLastQueue','confirmClear'],
    '播放':['speed','repeat','autoNext','shuffle','rememberVolume'],
    '界面':['theme','showPlaylist','autoHide','autoHideDelay','alwaysOnTop','mouseWheel','doubleClick'],
    '视频输出':['renderer','decode','vsync'],
    '画面调整':['aspect','customRatioW','customRatioH','scale','rotation','brightness','contrast','saturation','hue','sharpen','denoise','grayscale'],
    '字幕':['autoSubtitle','subtitleEnabled','subtitleFont','subtitleSize','subtitleColor','subtitlePosition','subtitleDelay','subtitleEncoding'],
    '音轨':['preferredAudio','channel','audioLanguage'],
    '快捷键':[],
    '截图':['shotFormat','shotDirectory','shotPattern','shotQuality'],
    '性能':['diagnostics']
  }[active.value]||[]
  for(const key of keys)draft.value[key]=key==='autoNext'?props.autoNext:defaults[key]
  changed()
}
function close(){if(dirty.value){discardConfirm.value=true;return}emit('close');nextTick(()=>previousFocus?.focus?.())}
function discardChanges(){dirty.value=false;discardConfirm.value=false;emit('close');nextTick(()=>previousFocus?.focus?.())}
function trapTab(e){
  const nodes=[...(dialogRef.value?.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])')||[])].filter(x=>x.getClientRects().length)
  if(!nodes.length)return
  const first=nodes[0],last=nodes[nodes.length-1]
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
}
function onKey(e){if(e.key==='Escape'){e.stopImmediatePropagation();e.stopPropagation();e.preventDefault();if(recording.value){recording.value=null;shortcutConflict.value='';return}close()}}
onMounted(()=>{previousFocus=document.activeElement;window.addEventListener('keydown',onKey,true);window.addEventListener('keydown',recordKey,true);nextTick(()=>dialogRef.value?.querySelector('button')?.focus())})
onBeforeUnmount(()=>{window.removeEventListener('keydown',onKey,true);window.removeEventListener('keydown',recordKey,true)})
watch(()=>props.autoNext,v=>{if(!dirty.value)draft.value.autoNext=v})
</script>

<template>
<div class="modal-backdrop" @click.self="close">
  <section ref="dialogRef" class="settings-window settings-window-expanded" role="dialog" aria-modal="true" aria-labelledby="settings-dialog-title" @keydown.tab="trapTab">
    <header class="settings-header">
      <div class="settings-title"><span class="settings-logo"><BrandMark :size="18" /></span><div><b id="settings-dialog-title">播放器设置</b><small>配置你的播放体验</small></div></div>
      <div class="settings-header-actions"><span v-if="isPrototype" class="prototype-label">交互原型 · 不写入配置</span><button class="quiet-icon" aria-label="关闭设置" @click="close"><X :size="18"/></button></div>
    </header>
    <div class="settings-layout">
      <nav class="settings-nav" aria-label="设置分类">
        <span class="nav-overline">偏好设置</span>
        <button v-for="g in groups" :key="g.name" :class="{active:active===g.name}" :aria-current="active===g.name?'page':undefined" @click="active=g.name"><component :is="g.icon" :size="16"/>{{g.name}}</button>
        <div class="settings-nav-foot">LNPlayer 桌面播放器<br/>设置预览</div>
      </nav>
      <main class="settings-main" :key="active">
        <div class="settings-page-title"><div><h2>{{active}}</h2><p>{{page.desc}}</p></div><span>{{String(groups.findIndex(x=>x.name===active)+1).padStart(2,'0')}} <i>/ 10</i></span></div>

        <template v-if="active==='常规'">
          <section class="settings-section"><h3>启动与恢复</h3>
            <label class="setting-toggle"><span><b>记住窗口大小与位置</b><small>下次启动时恢复窗口布局</small></span><input type="checkbox" :checked="draft.rememberWindow" @change="set('rememberWindow',$event.target.checked)"/></label>
            <label class="setting-toggle"><span><b>记住每个视频的播放位置</b><small>重新打开视频时从上次位置继续</small></span><input type="checkbox" :checked="draft.rememberPosition" @change="set('rememberPosition',$event.target.checked)"/></label>
            <label class="setting-toggle"><span><b>恢复上次播放队列</b><small>启动时恢复退出前的队列，不自动开始播放</small></span><input type="checkbox" :checked="draft.openLastQueue" @change="set('openLastQueue',$event.target.checked)"/></label>
          </section>
          <section class="settings-section"><h3>文件与确认</h3>
            <div class="info-row"><span>配置文件</span><b>Data/settings.ini（桌面端）</b></div>
            <div class="info-row"><span>文件关联</span><b>由 Windows 默认应用设置管理</b></div>
            <label class="setting-toggle"><span><b>清空队列前确认</b><small>避免误操作清除当前会话队列</small></span><input type="checkbox" :checked="draft.confirmClear" @change="set('confirmClear',$event.target.checked)"/></label>
          </section>
        </template>

        <template v-else-if="active==='播放'">
          <section class="settings-section"><h3>默认播放行为</h3>
            <div class="setting-field"><label for="setting-speed">默认播放速度</label><select id="setting-speed" :value="draft.speed" @change="set('speed',$event.target.value)"><option>0.5×</option><option>0.75×</option><option>1.0×</option><option>1.25×</option><option>1.5×</option><option>2.0×</option></select></div>
            <div class="setting-field"><label for="setting-repeat">默认循环模式</label><select id="setting-repeat" :value="draft.repeat" @change="set('repeat',$event.target.value)"><option>关闭</option><option>列表循环</option><option>单项循环</option></select></div>
            <label class="setting-toggle"><span><b>播放结束后自动播放下一个</b><small>到达队列末尾时遵循循环模式</small></span><input type="checkbox" :checked="draft.autoNext" @change="set('autoNext',$event.target.checked)"/></label>
            <label class="setting-toggle"><span><b>随机播放</b><small>在当前队列中随机选择下一项</small></span><input type="checkbox" :checked="draft.shuffle" @change="set('shuffle',$event.target.checked)"/></label>
            <label class="setting-toggle"><span><b>记住音量</b><small>下次启动时恢复上次音量</small></span><input type="checkbox" :checked="draft.rememberVolume" @change="set('rememberVolume',$event.target.checked)"/></label>
          </section>
        </template>

        <template v-else-if="active==='界面'">
          <section class="settings-section"><h3>窗口与外观</h3>
            <div class="setting-field"><label>界面主题</label><div class="theme-fixed-choice"><span class="theme-swatch"></span><strong>浅色 · 红白</strong><small>首发版本 · 统一视觉主题</small></div></div>
            <label class="setting-toggle"><span><b>默认显示播放列表</b><small>打开播放器时显示右侧队列面板</small></span><input type="checkbox" :checked="draft.showPlaylist" @change="set('showPlaylist',$event.target.checked)"/></label>
            <label class="setting-toggle"><span><b>自动隐藏播放控制栏</b><small>鼠标离开控制区域后隐藏</small></span><input type="checkbox" :checked="draft.autoHide" @change="set('autoHide',$event.target.checked)"/></label>
            <div class="setting-field"><label for="setting-hide-delay">控制栏隐藏延迟</label><select id="setting-hide-delay" :value="draft.autoHideDelay" @change="set('autoHideDelay',$event.target.value)"><option>1 秒</option><option>2 秒</option><option>3 秒</option><option>5 秒</option><option>永不</option></select></div>
            <label class="setting-toggle"><span><b>窗口始终置顶</b><small>让播放器窗口保持在其他窗口上方</small></span><input type="checkbox" :checked="draft.alwaysOnTop" @change="set('alwaysOnTop',$event.target.checked)"/></label>
          </section>
          <section class="settings-section"><h3>鼠标行为</h3>
            <div class="setting-field"><label for="setting-wheel">滚轮行为</label><select id="setting-wheel" :value="draft.mouseWheel" @change="set('mouseWheel',$event.target.value)"><option>调节音量</option><option>±5 秒定位</option><option>画面缩放</option></select></div>
            <div class="setting-field"><label for="setting-double">双击视频画面</label><select id="setting-double" :value="draft.doubleClick" @change="set('doubleClick',$event.target.value)"><option>切换全屏</option><option>播放 / 暂停</option><option>无操作</option></select></div>
          </section>
        </template>

        <template v-else-if="active==='视频输出'">
          <section class="settings-section"><h3>渲染路径</h3>
            <div class="info-row"><span>Windows 视频渲染器</span><b>{{draft.renderer}}</b></div>
            <div class="info-row"><span>垂直同步</span><b>{{draft.vsync}}</b></div>
            <div class="info-row"><span>硬件解码策略</span><b>{{draft.decode}}</b></div>
            <p class="settings-note"><Info :size="16"/> 当前原型不读取运行时设备。渲染器、解码器与设备状态必须由 Qt/Core 实际检测后显示。</p>
          </section>
          <section class="settings-section"><h3>能力与故障回退</h3>
            <div class="info-row"><span>硬件解码不可用</span><b>回退软件解码并显示原因</b></div>
            <div class="info-row"><span>渲染器初始化失败</span><b>显示错误详情与重试入口</b></div>
            <div class="info-row"><span>设备丢失</span><b>尝试重建设备并反馈结果</b></div>
          </section>
        </template>

        <template v-else-if="active==='画面调整'">
          <section class="settings-section"><h3>画面显示</h3>
            <div class="setting-field"><label for="setting-aspect">画面比例</label><select id="setting-aspect" :value="draft.aspect" @change="set('aspect',$event.target.value)"><option>自动（保持原始比例）</option><option>16:9</option><option>4:3</option><option>21:9</option><option>铺满窗口</option><option>自定义比例</option></select></div>
            <div v-if="draft.aspect==='自定义比例'" class="setting-field setting-ratio-fields"><label>自定义比例</label><div><input aria-label="比例宽度" type="number" min="1" max="10000" :value="draft.customRatioW" @input="set('customRatioW',Math.max(1,Number($event.target.value)||1))"/><span>:</span><input aria-label="比例高度" type="number" min="1" max="10000" :value="draft.customRatioH" @input="set('customRatioH',Math.max(1,Number($event.target.value)||1))"/></div></div>
            <div class="setting-field"><label for="setting-scale">缩放模式</label><select id="setting-scale" :value="draft.scale" @change="set('scale',$event.target.value)"><option>适应窗口</option><option>实际尺寸</option><option>填充窗口</option></select></div>
            <div class="setting-field"><label for="setting-rotation">画面旋转</label><select id="setting-rotation" :value="draft.rotation" @change="set('rotation',$event.target.value)"><option>0°</option><option>90°</option><option>180°</option><option>270°</option></select></div>
          </section>
          <section class="settings-section"><h3>图像滤镜</h3>
            <div v-for="f in [{key:'brightness',label:'亮度'},{key:'contrast',label:'对比度'},{key:'saturation',label:'饱和度'},{key:'hue',label:'色调'},{key:'sharpen',label:'锐化'},{key:'denoise',label:'降噪'}]" :key="f.key" class="setting-range"><label :for="'filter-'+f.key">{{f.label}}</label><input :id="'filter-'+f.key" type="range" min="-100" max="100" :value="draft[f.key]" @input="set(f.key,Number($event.target.value))"/><output>{{draft[f.key]}}</output></div>
            <label class="setting-toggle"><span><b>灰度</b><small>将画面转换为黑白效果</small></span><input type="checkbox" :checked="draft.grayscale" @change="set('grayscale',$event.target.checked)"/></label>
          </section>
        </template>

        <template v-else-if="active==='字幕'">
          <section class="settings-section"><h3>字幕加载</h3>
            <label class="setting-toggle"><span><b>启用字幕</b><small>允许显示当前媒体的字幕轨道</small></span><input type="checkbox" :checked="draft.subtitleEnabled" @change="set('subtitleEnabled',$event.target.checked)"/></label>
            <label class="setting-toggle"><span><b>自动加载同名外挂字幕</b><small>从视频所在目录查找同名字幕文件</small></span><input type="checkbox" :checked="draft.autoSubtitle" @change="set('autoSubtitle',$event.target.checked)"/></label>
            <div class="setting-field"><label for="setting-encoding">字幕编码</label><select id="setting-encoding" :value="draft.subtitleEncoding" @change="set('subtitleEncoding',$event.target.value)"><option>自动检测</option><option>UTF-8</option><option>GB18030</option><option>Big5</option></select></div>
          </section>
          <section class="settings-section"><h3>字幕样式与同步</h3>
            <div class="setting-field"><label for="setting-font">字体</label><select id="setting-font" :value="draft.subtitleFont" @change="set('subtitleFont',$event.target.value)"><option>Segoe UI</option><option>Microsoft YaHei UI</option><option>Noto Sans CJK SC</option></select></div>
            <div class="setting-field"><label for="setting-size">字号</label><select id="setting-size" :value="draft.subtitleSize" @change="set('subtitleSize',$event.target.value)"><option>较小</option><option>标准</option><option>较大</option><option>特大</option></select></div>
            <div class="setting-field"><label for="setting-color">颜色</label><select id="setting-color" :value="draft.subtitleColor" @change="set('subtitleColor',$event.target.value)"><option>白色</option><option>黄色</option><option>青色</option></select></div>
            <div class="setting-field"><label for="setting-position">垂直位置</label><select id="setting-position" :value="draft.subtitlePosition" @change="set('subtitlePosition',$event.target.value)"><option>底部</option><option>偏上</option><option>顶部</option></select></div>
            <div class="setting-range"><label for="setting-delay">默认同步偏移</label><input id="setting-delay" type="range" min="-10000" max="10000" step="100" :value="draft.subtitleDelay" @input="set('subtitleDelay',Number($event.target.value))"/><output>{{draft.subtitleDelay}} ms</output></div>
          </section>
        </template>

        <template v-else-if="active==='音轨'">
          <section class="settings-section"><h3>音轨偏好</h3>
            <div class="setting-field"><label for="setting-audio-language">首选语言</label><select id="setting-audio-language" :value="draft.audioLanguage" @change="set('audioLanguage',$event.target.value)"><option>跟随媒体首选语言</option><option>中文</option><option>English</option><option>日语</option><option>不指定</option></select></div>
            <div class="setting-field"><label for="setting-audio-track">默认音轨选择</label><select id="setting-audio-track" :value="draft.preferredAudio" @change="set('preferredAudio',$event.target.value)"><option>自动选择</option><option>优先默认轨道</option><option>优先高质量轨道</option></select></div>
            <div class="setting-field"><label for="setting-channel">声道布局</label><select id="setting-channel" :value="draft.channel" @change="set('channel',$event.target.value)"><option>自动</option><option>立体声</option><option>5.1 环绕声</option><option>7.1 环绕声</option></select></div>
            <p class="settings-note"><Info :size="16"/> 本页只定义视频文件内嵌音轨偏好，不提供独立音乐库或音频播放器功能。实际可用声道由系统音频后端决定。</p>
          </section>
          <section class="settings-section"><h3>播放中轨道状态</h3><div class="info-row"><span>当前媒体无音轨</span><b>禁用轨道选择并提示原因</b></div><div class="info-row"><span>轨道切换失败</span><b>保留原轨道并显示错误</b></div></section>
        </template>

        <template v-else-if="active==='快捷键'">
          <section class="settings-section"><h3>快捷键映射</h3>
            <label class="shortcut-search"><Search :size="16"/><input v-model="query" aria-label="搜索快捷键" placeholder="搜索操作名称或按键"/></label>
            <div v-for="item in filteredShortcuts" :key="item[0]" class="shortcut-line"><span>{{item[0]}}</span><kbd>{{shortcutMap[item[0]]||item[1]}}</kbd><button class="shortcut-edit" :class="{recording:recording===item[0]}" @click="beginRecord(item[0])">{{recording===item[0]?'请按下组合键':'更改'}}</button></div>
            <p v-if="recording" class="settings-note">正在录制「{{recording}}」快捷键。按 Esc 取消；按下组合键完成录制。</p><p v-if="shortcutConflict" class="settings-error" role="alert">{{shortcutConflict}}</p>
            <div v-if="!filteredShortcuts.length" class="settings-empty"><b>没有匹配的快捷键</b><p>请尝试其他操作名称或按键。</p></div>
            <p class="settings-note"><Info :size="16"/> 修改后点击“应用”保存原型状态。重复映射会被阻止；Esc 可取消当前录制。</p>
          </section>
        </template>

        <template v-else-if="active==='截图'">
          <section class="settings-section"><h3>保存格式</h3>
            <div class="setting-field"><label for="setting-format">图片格式</label><select id="setting-format" :value="draft.shotFormat" @change="set('shotFormat',$event.target.value)"><option>PNG</option><option>JPEG</option></select></div>
            <div v-if="draft.shotFormat==='JPEG'" class="setting-range"><label for="setting-quality">JPEG 质量</label><input id="setting-quality" type="range" min="50" max="100" :value="draft.shotQuality" @input="set('shotQuality',Number($event.target.value))"/><output>{{draft.shotQuality}}</output></div>
          </section>
          <section class="settings-section"><h3>保存位置与命名</h3>
            <div class="setting-field"><label for="setting-directory">默认保存目录</label><input id="setting-directory" class="setting-text-input" :value="draft.shotDirectory" @input="set('shotDirectory',$event.target.value)"/></div>
            <div class="setting-field"><label for="setting-pattern">文件命名模板</label><input id="setting-pattern" class="setting-text-input" :value="draft.shotPattern" @input="set('shotPattern',$event.target.value)"/></div>
            <p class="settings-note"><Info :size="16"/> 原型不访问本地文件系统；桌面端需在目录不可写或截图失败时显示明确错误和重试入口。</p>
          </section>
        </template>

        <template v-else>
          <section class="settings-section"><h3>当前运行时诊断</h3>
            <div class="info-row"><span>渲染器</span><b>由 Qt 运行时报告</b></div>
            <div class="info-row"><span>解码器</span><b>由 Core / FFmpeg 报告</b></div>
            <div class="info-row"><span>视频分辨率</span><b>无媒体时显示 —</b></div>
            <div class="info-row"><span>帧率 / 丢帧</span><b>仅在有可靠统计接口时显示</b></div>
            <div class="info-row"><span>硬件解码</span><b>显示实际选择及回退原因</b></div>
          </section>
          <section class="settings-section"><h3>诊断信息等级</h3><div class="setting-field"><label for="setting-diagnostics">信息详细程度</label><select id="setting-diagnostics" :value="draft.diagnostics" @change="set('diagnostics',$event.target.value)"><option>精简</option><option>标准</option><option>详细</option></select></div><p class="settings-note"><AlertCircle :size="16"/> 不展示虚构的 FPS、GPU 占用、温度或缓存数据。诊断值必须来自可验证的运行时接口。</p></section>
        </template>
      </main>
    </div>
    <footer class="settings-footer"><span class="settings-footer-note">更改仅保存在原型内存中 · Qt 配置由桌面版本管理</span><div class="settings-actions"><span v-if="saved" class="saved-label"><Check :size="14"/> 已应用（原型状态）</span><button class="secondary-button" @click="reset"><RotateCcw :size="14"/> 恢复当前分类默认值</button><button class="secondary-button" @click="close">关闭</button><button class="primary-button" :disabled="!dirty" @click="apply"><Check :size="16"/> 应用</button></div></footer>
    <div v-if="discardConfirm" class="settings-confirm-backdrop"><section class="settings-confirm" role="alertdialog" aria-modal="true" aria-labelledby="discard-title"><h3 id="discard-title">放弃未应用的更改？</h3><p>当前设置尚未应用。关闭后，这些更改将不会保留。</p><div><button class="secondary-button" @click="discardConfirm=false">继续编辑</button><button class="primary-button" @click="discardChanges">放弃更改</button></div></section></div>
  </section>
</div>
</template>
