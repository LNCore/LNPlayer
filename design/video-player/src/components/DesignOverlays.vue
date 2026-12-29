<script setup>
import { computed, ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { X, Copy, FileVideo, Film, AlertTriangle, FolderOpen, Info, CheckCircle2 } from '../icons/index.js'
import BrandMark from './BrandMark.vue'
const props = defineProps({ kind: { type: String, required: true }, current: { type: Object, default: null }, queueCount: { type: Number, default: 0 }, isPrototype: { type: Boolean, default: false } })
const emit = defineEmits(['close','action'])
const tab = ref('文件'), shotState=ref('success'), relinkState=ref('idle'), modalRef=ref(null)
let previousFocus=null, relinkTimer=null
const title = computed(() => ({media:'媒体信息',error:'无法播放此视频',screenshot:'截图结果',relink:'重新定位文件',clearQueue:'清空播放队列',about:'关于 LNPlayer'}[props.kind] || '详情'))
const demoName = computed(() => props.current?.name || '')
const demoOnly = '以下内容为界面设计示例，不代表真实媒体检测或文件操作结果。'
const fields = computed(() => props.kind==='media' && props.current ? ({
'文件':[['文件名',demoName.value],['完整路径','D:\\Videos\\Sample.mp4'],['容器','MP4'],['文件大小','1.82 GB'],['时长','08:42']],
'视频':[['编码','HEVC / H.265'],['分辨率','3840 × 2160'],['帧率','23.976 fps'],['像素格式','yuv420p10le'],['色彩空间','BT.2020']],
'音频':[['编码','AAC'],['采样率','48 kHz'],['声道','2.0 Stereo'],['语言','中文']],
'字幕':[['轨道','未检测（示例）'],['外挂字幕','未加载']]
})[tab.value] || [] : [])
async function copy(value){try{await navigator.clipboard.writeText(String(value));emit('action','已复制到剪贴板')}catch{emit('action','浏览器未授予剪贴板权限，请手动选择并复制内容')}}
function onKey(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();emit('close');return}if(e.key==='Tab'&&modalRef.value){const nodes=[...modalRef.value.querySelectorAll('button:not(:disabled),[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex=\"-1\"])')].filter(x=>x.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}
onMounted(()=>{previousFocus=document.activeElement;window.addEventListener('keydown',onKey,true);nextTick(()=>modalRef.value?.querySelector('button')?.focus())})
onBeforeUnmount(()=>{window.removeEventListener('keydown',onKey,true);clearTimeout(relinkTimer);nextTick(()=>previousFocus?.focus?.())})
</script>
<template>
  <div class="design-modal-backdrop" @click.self="emit('close')">
    <section ref="modalRef" class="design-modal" role="dialog" aria-modal="true" :aria-label="title">
      <header class="design-modal-header"><div><span class="design-modal-kicker">LNPLAYER · UI PREVIEW</span><h2>{{title}}</h2></div><button class="design-modal-close" aria-label="关闭" @click="emit('close')"><X :size="18"/></button></header>
      <div class="design-modal-body">
        <template v-if="kind==='media'">
          <template v-if="!current"><div class="design-empty-state"><Film :size="32"/><strong>尚未载入媒体</strong><span>打开视频后，这里会显示文件、视频、音频和字幕流的检测信息。</span></div></template>
          <template v-else><p class="design-modal-note"><Info :size="16"/> {{demoOnly}}</p>
          <nav class="design-tabs" aria-label="媒体信息分类"><button v-for="name in ['文件','视频','音频','字幕']" :key="name" :class="{active:tab===name}" @click="tab=name">{{name}}</button></nav>
          <div class="design-info-grid"><div v-for="field in fields" :key="field[0]" class="design-info-cell"><span>{{field[0]}}</span><strong>{{field[1]||'未知'}}</strong><button aria-label="复制字段" @click="copy(field[1]||'未知')"><Copy :size="14"/></button></div></div></template>
        </template>
        <template v-else-if="kind==='clearQueue'">
          <div class="design-alert warning"><AlertTriangle :size="24"/><div><strong>清空播放队列？</strong><p>将从当前会话中移除全部 {{queueCount}} 个视频项目。此操作不会删除电脑上的原始文件。</p></div></div>
          <div class="design-confirm-actions"><button @click="emit('close')">取消</button><button class="danger-button" @click="emit('action','confirm-clear')">清空队列</button></div>
        </template>
        <template v-else-if="kind==='error'">
          <div class="design-alert"><AlertTriangle :size="24"/><div><strong>无法解码媒体内容</strong><p>文件可能已损坏，或当前解码路径暂不支持该编码格式。</p></div></div>
          <h3>建议尝试</h3><ol class="design-recovery"><li>重新打开文件，确认文件可以正常读取。</li><li>尝试切换硬件/软件解码路径。</li><li>查看技术详情并复制错误报告。</li></ol><div class="design-dual-actions"><button @click="emit('action','重试播放状态预览')">重试播放</button><button @click="emit('action','选择其他文件状态预览')">选择其他文件</button><button class="danger-outline" @click="emit('action','移除队列项状态预览')">从队列移除</button></div>
          <details class="design-technical"><summary>技术详情（示例）</summary><code>Demuxer: sample.mp4\nDecoder: HEVC\nStatus: AVERROR_INVALIDDATA\nSource: demonstration only</code><button class="design-inline-action" @click="copy('示例错误报告')"><Copy :size="14"/>复制错误详情</button></details>
        </template>
        <template v-else-if="kind==='screenshot'">
          <div class="design-result-icon" :class="{failed:shotState==='failure'}"><component :is="shotState==='success'?CheckCircle2:AlertTriangle" :size="32"/></div><h3 class="design-centered">{{shotState==='success'?'截图已保存':'截图保存失败'}}</h3><p class="design-centered muted">{{shotState==='success'?'文件写入成功后展示保存位置与后续操作。':'无法写入目标目录。请检查权限或选择其他保存位置。'}}</p>
          <div class="design-result-path"><span>{{shotState==='success'?'保存位置':'失败原因'}}</span><strong>{{shotState==='success'?'D:\\Pictures\\LNPlayer\\sample_001.png':'目标目录不可写 · 示例状态'}}</strong></div>
          <div v-if="shotState==='success'" class="design-dual-actions"><button @click="emit('action','打开截图目录状态预览')"><FolderOpen :size="14"/>打开目录</button><button @click="copy('D:\\Pictures\\LNPlayer\\sample_001.png')"><Copy :size="14"/>复制路径</button></div><div v-else class="design-dual-actions"><button @click="emit('action','更改截图保存位置状态预览')">更改保存位置</button><button @click="emit('action','重新截图状态预览')">重试截图</button></div>
          <div class="design-dual-actions"><button :class="{active:shotState==='success'}" @click="shotState='success'">成功状态</button><button class="danger-outline" :class="{active:shotState==='failure'}" @click="shotState='failure'">失败状态</button></div>
        </template>
        <template v-else-if="kind==='relink'">
          <div class="design-alert warning"><FileVideo :size="24"/><div><strong>原文件暂时不可用</strong><p>{{demoName||'coastline_4k.mp4'}}</p><small>上次位置：D:\\Videos\\Sample.mp4</small></div></div>
          <div class="design-drop-target"><component :is="relinkState==='matched'?CheckCircle2:FolderOpen" :size="24"/><strong>{{({idle:'选择文件以重新定位',validating:'正在验证媒体文件',matched:'文件匹配成功',mismatch:'所选文件不匹配',failure:'无法读取所选文件',cancelled:'已取消重新定位'})[relinkState]}}</strong><span>{{({idle:'选择正确的视频文件后，桌面版会重新验证媒体并更新队列引用。',validating:'正在检查文件可访问性、容器和媒体流信息。',matched:'已确认文件可读取。确认后才会更新队列引用。',mismatch:'所选文件与原媒体不匹配，原路径保持不变。',failure:'文件无法读取，请选择其他文件或检查访问权限。',cancelled:'原失效状态和原路径均保持不变。'})[relinkState]}}</span><div class="design-dual-actions"><button @click="relinkState='validating';clearTimeout(relinkTimer);relinkTimer=setTimeout(()=>relinkState='matched',650)">选择文件</button><button v-if="relinkState==='matched'" @click="emit('action','重新定位成功状态预览；未修改真实队列')">确认替换</button><button class="danger-outline" @click="relinkState='mismatch'">预览不匹配</button><button @click="relinkState='cancelled'">取消</button></div></div>
          <p class="design-modal-note">这是状态流设计预览，不调用系统文件选择器、不修改真实文件路径。</p>
        </template>
        <template v-else>
          <div class="design-about-mark"><BrandMark :size="32" /></div><h3 class="design-centered">LNPlayer</h3><p class="design-centered muted">本地视频播放器</p>
          <div class="design-about-meta"><span>版本</span><strong>版本号由构建元数据提供</strong><span>构建类型</span><strong>Debug / Release（运行时读取）</strong><span>界面技术</span><strong>Qt Desktop · FFmpeg</strong><span>第三方许可</span><strong>随正式发行包提供许可清单</strong></div>
          <p class="design-modal-note"><Info :size="16"/> 当前为产品设计占位，不代表正式版本或许可证声明。</p>
        </template>
      </div>
      <footer class="design-modal-footer"><span v-if="isPrototype">示例数据 · 不执行真实文件操作</span><button @click="emit('close')">关闭</button></footer>
    </section>
  </div>
</template>