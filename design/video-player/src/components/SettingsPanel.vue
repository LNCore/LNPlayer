<script setup>
import { computed, ref } from 'vue'
import { X, Check, Monitor, SlidersHorizontal, Captions, AudioLines, Keyboard, Gauge, PlayCircle, Palette, Camera, Settings2, Info, AlertCircle } from 'lucide-vue-next'
const props=defineProps({autoNext:{type:Boolean,default:true}})
const emit=defineEmits(['close','update:auto-next'])
const groups=[
{name:'常规',icon:Settings2,desc:'启动行为与播放器基础选项'},
{name:'播放',icon:PlayCircle,desc:'默认播放行为与队列策略'},
{name:'界面',icon:Palette,desc:'窗口、播放列表与控制栏'},
{name:'视频输出',icon:Monitor,desc:'渲染器与硬件解码状态'},
{name:'画面调整',icon:SlidersHorizontal,desc:'比例、缩放与图像滤镜'},
{name:'字幕',icon:Captions,desc:'字幕加载、样式与同步'},
{name:'音轨',icon:AudioLines,desc:'音频输出与轨道选择'},
{name:'快捷键',icon:Keyboard,desc:'查看播放器键盘操作'},
{name:'截图',icon:Camera,desc:'截图格式与保存位置'},
{name:'性能',icon:Gauge,desc:'解码与渲染性能信息'}
]
const active=ref('常规'), dirty=ref(false), saved=ref(false), draftAutoNext=ref(props.autoNext)
const page=computed(()=>groups.find(x=>x.name===active.value))
function changed(){dirty.value=true;saved.value=false}
function apply(){emit('update:auto-next',draftAutoNext.value);dirty.value=false;saved.value=true}
function close(){if(dirty.value&&!window.confirm('关闭将丢弃本页其他未应用的演示设置，是否继续？'))return;dirty.value=false;emit('close')}
</script>
<template>
<div class="modal-backdrop" @click.self="close">
  <section class="settings-window" role="dialog" aria-modal="true" aria-labelledby="settings-dialog-title" @keydown.esc.stop.prevent="close">
    <header class="settings-header"><div class="settings-title"><span class="settings-logo">L</span><div><b id="settings-dialog-title">播放器设置</b><small>配置你的播放体验</small></div></div><button class="quiet-icon" aria-label="关闭设置" @click="close"><X :size="18"/></button></header>
    <div class="settings-layout">
      <nav class="settings-nav" aria-label="设置分类"><span class="nav-overline">偏好设置</span><button v-for="g in groups" :key="g.name" :class="{active:active===g.name}" @click="active=g.name"><component :is="g.icon" :size="17"/>{{g.name}}</button><div class="settings-nav-foot">LNPlayer 桌面播放器<br/>交互设计预览</div></nav>
      <main class="settings-main">
        <div class="settings-page-title"><div><h2>{{active}}</h2><p>{{page.desc}}</p></div><span>{{String(groups.findIndex(x=>x.name===active)+1).padStart(2,'0')}} <i>/ 10</i></span></div>
        <div v-if="active==='常规'" class="settings-section"><h3>启动与行为</h3><label class="setting-toggle"><span><b>记住窗口大小与位置</b><small>下次启动时恢复上次窗口布局</small></span><input type="checkbox" checked @change="changed"/></label><label class="setting-toggle"><span><b>记住每个视频的播放位置</b><small>重新打开视频时从上次位置继续</small></span><input type="checkbox" checked @change="changed"/></label><label class="setting-toggle"><span><b>播放结束后自动播放下一个</b><small>按当前队列顺序继续播放</small></span><input type="checkbox"  :checked="draftAutoNext" @change="draftAutoNext=$event.target.checked;changed()"/></label></div>
        <div v-else-if="active==='播放'" class="settings-section"><h3>默认播放行为</h3><div class="setting-field"><label>默认播放速度</label><select @change="changed"><option>1.0×（正常）</option><option>1.25×</option><option>1.5×</option><option>2.0×</option></select></div><div class="setting-field"><label>播放结束后</label><select @change="changed"><option>播放队列中的下一个视频</option><option>停止播放</option></select></div><p class="settings-note"><Info :size="15"/> 选项为原型交互示例；Qt 版本以实际保存的播放器配置为准。</p></div>
        <div v-else-if="active==='界面'" class="settings-section"><h3>窗口与外观</h3><div class="setting-field"><label>界面主题</label><select @change="changed"><option>浅色 · 红白</option><option>跟随系统</option></select></div><label class="setting-toggle"><span><b>默认显示播放列表</b><small>打开播放器时显示右侧队列面板</small></span><input type="checkbox" checked @change="changed"/></label><label class="setting-toggle"><span><b>全屏时自动隐藏控制栏</b><small>鼠标移动或键盘操作时重新显示</small></span><input type="checkbox" @change="changed"/></label></div>
        <div v-else-if="active==='视频输出'" class="settings-section"><h3>当前输出能力</h3><div class="info-row"><span>Windows 目标渲染器</span><b>Direct3D 11（Qt 版本）</b></div><div class="info-row"><span>硬件解码</span><b>由 Core / FFmpeg 自动选择</b></div><p class="settings-note"><Info :size="15"/> 实际设备和解码状态应由运行时检测；此处不模拟设备检测结果。</p></div>
        <div v-else-if="active==='画面调整'" class="settings-section"><h3>画面显示</h3><div class="setting-field"><label>默认画面比例</label><select @change="changed"><option>自动（保持原始比例）</option><option>16:9</option><option>4:3</option><option>铺满窗口</option></select></div><div class="setting-field"><label>画面缩放</label><select @change="changed"><option>适应窗口</option><option>实际尺寸</option></select></div><p class="settings-note"><Info :size="15"/> 旋转和滤镜选项仅在 Qt 对应功能开放后显示。</p></div>
        <div v-else-if="active==='字幕'" class="settings-section"><h3>字幕偏好</h3><label class="setting-toggle"><span><b>自动加载同名外挂字幕</b><small>从视频文件所在目录查找字幕</small></span><input type="checkbox" checked @change="changed"/></label><div class="setting-field"><label>默认字幕字号</label><select @change="changed"><option>自动</option><option>较小</option><option>标准</option><option>较大</option></select></div><div class="setting-field"><label>默认字幕颜色</label><select @change="changed"><option>白色</option><option>黄色</option><option>青色</option></select></div></div>
        <div v-else-if="active==='音轨'" class="settings-section"><h3>音频输出</h3><div class="info-row"><span>输出设备</span><b>由 Qt 音频后端提供</b></div><div class="setting-field"><label>默认声道布局</label><select @change="changed"><option>自动</option><option>立体声</option></select></div><p class="settings-note"><Info :size="15"/> 可用设备与声道能力由系统音频后端提供。</p></div>
        <div v-else-if="active==='快捷键'" class="settings-section"><h3>常用快捷键</h3><div class="shortcut-line"><span>播放 / 暂停</span><kbd>Space</kbd></div><div class="shortcut-line"><span>快退 / 快进</span><kbd>← / →</kbd></div><div class="shortcut-line"><span>全屏切换</span><kbd>F</kbd></div><div class="shortcut-line"><span>静音切换</span><kbd>M</kbd></div><div class="shortcut-line"><span>关闭菜单 / 退出全屏</span><kbd>Esc</kbd></div><p class="settings-note"><Info :size="15"/> 原型展示默认快捷键；自定义编辑需与 Qt 快捷键配置同步后开放。</p></div>
        <div v-else-if="active==='截图'" class="settings-section"><h3>截图保存</h3><div class="setting-field"><label>默认图片格式</label><select @change="changed"><option>PNG（无损）</option><option>JPEG</option><option>BMP</option></select></div><p class="settings-note"><Info :size="15"/> 保存目录由桌面端配置；原型不访问本地文件系统。</p></div>
        <div v-else class="settings-section"><h3>性能与诊断</h3><div class="info-row"><span>解码后端</span><b>运行时决定</b></div><div class="info-row"><span>视频渲染器</span><b>运行时检测</b></div><div class="info-row"><span>缓存策略</span><b>自动</b></div><p class="settings-note"><AlertCircle :size="15"/> 不展示伪造的 FPS、GPU 占用或硬件解码状态。具体诊断信息由播放器运行时提供。</p></div>
      </main>
    </div>
    <footer class="settings-footer"><span class="settings-footer-note">原型预览 · 不写入本地配置</span><div class="settings-actions"><span v-if="saved" class="saved-label"><Check :size="14"/> 已应用（原型状态）</span><button class="secondary-button" @click="close">关闭</button><button class="primary-button" :disabled="!dirty" @click="apply"><Check :size="15"/> 应用</button></div></footer>
  </section>
</div>
</template>