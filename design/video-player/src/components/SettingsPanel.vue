<script setup>
import { ref, computed } from 'vue'
import { X, RotateCcw, Check, Monitor, SlidersHorizontal, Captions, AudioLines, Keyboard, Gauge, PlayCircle, Palette, Camera, Settings2 } from 'lucide-vue-next'
const emit = defineEmits(['close'])
const groups = [
  { name:'常规', icon:Settings2, desc:'启动、文件关联与数据目录' },
  { name:'播放', icon:PlayCircle, desc:'播放行为、循环与默认速度' },
  { name:'界面', icon:Palette, desc:'窗口、主题与控制栏显示' },
  { name:'视频输出', icon:Monitor, desc:'渲染器、显示器与色彩输出' },
  { name:'画面调整', icon:SlidersHorizontal, desc:'比例、缩放、旋转与图像滤镜' },
  { name:'字幕', icon:Captions, desc:'字幕加载、样式与同步' },
  { name:'音轨', icon:AudioLines, desc:'音频输出、声道与同步' },
  { name:'快捷键', icon:Keyboard, desc:'键盘操作与快捷键映射' },
  { name:'截图', icon:Camera, desc:'截图格式、质量与保存位置' },
  { name:'性能', icon:Gauge, desc:'硬件解码、缓存与性能策略' }
]
const active = ref('常规')
const page = computed(() => groups.find(x => x.name === active.value))
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <section class="settings-window" role="dialog" aria-modal="true" aria-label="播放器设置">
      <header class="settings-titlebar"><div class="settings-brand"><span class="mini-brand">▶</span><div><strong>播放器设置</strong><small>配置 LNPlayer 的播放体验</small></div></div><button class="icon-button light" @click="emit('close')" aria-label="关闭"><X :size="18"/></button></header>
      <div class="settings-body">
        <nav class="settings-nav"><div class="nav-caption">设置</div><button v-for="group in groups" :key="group.name" class="settings-nav-item" :class="{ active: active === group.name }" @click="active = group.name"><component :is="group.icon" :size="17"/><span>{{ group.name }}</span></button><div class="nav-version">LNPlayer · Desktop<br/>设计预览版本</div></nav>
        <main class="settings-content">
          <div class="settings-page-heading"><div><h2>{{ active }}</h2><p>{{ page.desc }}</p></div><span class="settings-page-index">{{ String(groups.findIndex(x => x.name === active) + 1).padStart(2,'0') }} / 10</span></div>
          <template v-if="active === '常规'">
            <section class="setting-group"><h3>启动行为</h3><label class="setting-row"><span><b>启动时恢复上次播放位置</b><small>继续上次关闭播放器时的视频进度</small></span><input type="checkbox" checked/></label><label class="setting-row"><span><b>启动时检查更新</b><small>仅在有可用更新时显示提示</small></span><input type="checkbox" checked/></label><label class="setting-row"><span><b>记住窗口大小与位置</b><small>下次启动时恢复窗口布局</small></span><input type="checkbox" checked/></label></section>
            <section class="setting-group"><h3>文件与目录</h3><div class="setting-field"><label>截图保存目录</label><div class="field-with-action"><input value="程序目录 / Data / Screenshots" readonly/><button class="secondary-button">浏览…</button></div></div><div class="setting-field"><label>配置文件</label><div class="field-with-action"><input value="程序目录 / Data / settings.ini" readonly/><button class="secondary-button">打开目录</button></div></div></section>
          </template>
          <template v-else-if="active === '播放'">
            <section class="setting-group"><h3>播放行为</h3><label class="setting-row"><span><b>自动播放下一个文件</b><small>当前视频结束后继续播放队列</small></span><input type="checkbox" checked/></label><label class="setting-row"><span><b>记住每个视频的播放位置</b><small>按文件分别保存播放进度</small></span><input type="checkbox" checked/></label><div class="setting-field"><label>默认播放速度</label><select><option>1.0×（正常）</option><option>1.25×</option><option>1.5×</option><option>2.0×</option></select></div><div class="setting-field"><label>结束后的行为</label><select><option>播放下一个文件</option><option>停止播放</option><option>退出播放器</option></select></div></section>
          </template>
          <template v-else-if="active === '界面'">
            <section class="setting-group"><h3>外观</h3><div class="setting-field"><label>界面主题</label><select><option>浅色（红白）</option><option>跟随系统</option><option>深色</option></select></div><div class="setting-field"><label>界面语言</label><select><option>简体中文</option><option>English</option></select></div><label class="setting-row"><span><b>窗口化时显示标题栏</b><small>鼠标移至窗口顶部时显示</small></span><input type="checkbox" checked/></label><label class="setting-row"><span><b>自动隐藏播放控制栏</b><small>鼠标静止一段时间后隐藏</small></span><input type="checkbox"/></label></section>
          </template>
          <template v-else-if="active === '视频输出'">
            <section class="setting-group"><h3>视频渲染</h3><div class="setting-field"><label>视频渲染器</label><select><option>自动选择</option><option>Direct3D 11</option></select></div><div class="setting-field"><label>硬件解码</label><select><option>自动</option><option>启用</option><option>禁用</option></select></div><label class="setting-row"><span><b>垂直同步</b><small>减少画面撕裂</small></span><input type="checkbox" checked/></label></section>
          </template>
          <template v-else-if="active === '画面调整'">
            <section class="setting-group"><h3>画面显示</h3><div class="setting-field"><label>默认画面比例</label><select><option>自动（原始比例）</option><option>16:9</option><option>4:3</option><option>铺满窗口</option></select></div><div class="setting-field"><label>缩放模式</label><select><option>保持宽高比</option><option>适应窗口</option><option>实际尺寸</option></select></div><div class="setting-field"><label>旋转</label><select><option>0°</option><option>90°</option><option>180°</option><option>270°</option></select></div></section>
          </template>
          <template v-else-if="active === '字幕'">
            <section class="setting-group"><h3>字幕显示</h3><label class="setting-row"><span><b>自动加载同名字幕</b><small>从视频所在目录查找字幕文件</small></span><input type="checkbox" checked/></label><div class="setting-field"><label>默认字幕语言</label><select><option>跟随文件</option><option>简体中文</option><option>English</option></select></div><div class="setting-field"><label>字幕字号</label><select><option>标准</option><option>较大</option><option>较小</option></select></div></section>
          </template>
          <template v-else-if="active === '音轨'">
            <section class="setting-group"><h3>音频输出</h3><div class="setting-field"><label>输出设备</label><select><option>系统默认设备</option></select></div><div class="setting-field"><label>声道布局</label><select><option>自动</option><option>立体声</option><option>5.1 环绕声</option></select></div><label class="setting-row"><span><b>音频独占模式</b><small>由系统与输出设备能力决定</small></span><input type="checkbox"/></label></section>
          </template>
          <template v-else-if="active === '快捷键'">
            <section class="setting-group"><h3>常用快捷键</h3><div class="shortcut-row"><span>播放 / 暂停</span><kbd>Space</kbd></div><div class="shortcut-row"><span>快退 5 秒</span><kbd>←</kbd></div><div class="shortcut-row"><span>快进 5 秒</span><kbd>→</kbd></div><div class="shortcut-row"><span>全屏切换</span><kbd>F</kbd></div><div class="shortcut-row"><span>静音切换</span><kbd>M</kbd></div></section>
          </template>
          <template v-else-if="active === '截图'">
            <section class="setting-group"><h3>截图输出</h3><div class="setting-field"><label>图片格式</label><select><option>PNG（无损）</option><option>JPEG</option></select></div><div class="setting-field"><label>JPEG 质量</label><select><option>高（90）</option><option>最高（100）</option></select></div><label class="setting-row"><span><b>截图时隐藏控制栏</b><small>仅保留视频画面</small></span><input type="checkbox" checked/></label></section>
          </template>
          <template v-else>
            <section class="setting-group"><h3>性能策略</h3><div class="setting-field"><label>硬件解码策略</label><select><option>自动选择最佳方式</option><option>优先硬件解码</option><option>软件解码</option></select></div><div class="setting-field"><label>预读缓存</label><select><option>自动</option><option>低</option><option>标准</option><option>高</option></select></div><label class="setting-row"><span><b>允许多线程解码</b><small>由解码器与视频格式共同决定</small></span><input type="checkbox" checked/></label></section>
          </template>
        </main>
      </div>
      <footer class="settings-footer"><button class="text-button"><RotateCcw :size="14"/> 恢复默认</button><div><button class="secondary-button" @click="emit('close')">取消</button><button class="primary-button" @click="emit('close')"><Check :size="15"/> 应用</button></div></footer>
    </section>
  </div>
</template>