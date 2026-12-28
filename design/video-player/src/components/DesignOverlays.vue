<script setup>
import { computed, ref } from 'vue'
import { X, Copy, FileVideo, Film, AudioLines, Subtitles, AlertTriangle, FolderOpen, CheckCircle2, Info, ExternalLink } from 'lucide-vue-next'
const props = defineProps({ kind: { type: String, required: true }, current: { type: Object, default: null } })
const emit = defineEmits(['close','action'])
const tab = ref('文件')
const title = computed(() => ({media:'媒体信息',error:'无法播放此视频',screenshot:'截图结果',relink:'重新定位文件',about:'关于 LNPlayer'}[props.kind] || '详情'))
const demoName = computed(() => props.current?.name || '沿海公路 · 4K 演示片')
const demoOnly = '以下内容为界面设计示例，不代表真实媒体检测或文件操作结果。'
const fields = computed(() => props.kind==='media' ? ({
'文件':[['文件名',demoName.value],['完整路径','D:\\Videos\\Sample.mp4'],['容器','MP4'],['文件大小','1.82 GB'],['时长','08:42']],
'视频':[['编码','HEVC / H.265'],['分辨率','3840 × 2160'],['帧率','23.976 fps'],['像素格式','yuv420p10le'],['色彩空间','BT.2020']],
'音频':[['编码','AAC'],['采样率','48 kHz'],['声道','2.0 Stereo'],['语言','中文']],
'字幕':[['轨道','未检测（示例）'],['外挂字幕','未加载']]
})[tab.value] || [] : [])
function copy(value){emit('action','已复制示例内容（原型反馈）')}
</script>
<template>
  <div class="design-modal-backdrop" @click.self="emit('close')">
    <section class="design-modal" role="dialog" aria-modal="true" :aria-label="title">
      <header class="design-modal-header"><div><span class="design-modal-kicker">LNPLAYER · UI PREVIEW</span><h2>{{title}}</h2></div><button class="design-modal-close" aria-label="关闭" @click="emit('close')"><X :size="19"/></button></header>
      <div class="design-modal-body">
        <template v-if="kind==='media'">
          <p class="design-modal-note"><Info :size="15"/> {{demoOnly}}</p>
          <nav class="design-tabs" aria-label="媒体信息分类"><button v-for="name in ['文件','视频','音频','字幕']" :key="name" :class="{active:tab===name}" @click="tab=name">{{name}}</button></nav>
          <div class="design-info-grid"><div v-for="field in fields" :key="field[0]" class="design-info-cell"><span>{{field[0]}}</span><strong>{{field[1]}}</strong><button aria-label="复制字段" @click="copy(field[1])"><Copy :size="13"/></button></div></div>
        </template>
        <template v-else-if="kind==='error'">
          <div class="design-alert"><AlertTriangle :size="22"/><div><strong>无法解码媒体内容</strong><p>文件可能已损坏，或当前解码路径暂不支持该编码格式。</p></div></div>
          <h3>建议尝试</h3><ol class="design-recovery"><li>重新打开文件，确认文件可以正常读取。</li><li>尝试切换硬件/软件解码路径。</li><li>查看技术详情并复制错误报告。</li></ol>
          <details class="design-technical"><summary>技术详情（示例）</summary><code>Demuxer: sample.mp4\nDecoder: HEVC\nStatus: AVERROR_INVALIDDATA\nSource: demonstration only</code><button class="design-inline-action" @click="copy('示例错误报告')"><Copy :size="14"/>复制错误详情</button></details>
        </template>
        <template v-else-if="kind==='screenshot'">
          <div class="design-result-icon"><CheckCircle2 :size="30"/></div><h3 class="design-centered">截图反馈状态预览</h3><p class="design-centered muted">成功态与失败态均需在真实写入结果返回后展示；此原型不创建图片文件。</p>
          <div class="design-result-path"><span>成功示例路径</span><strong>D:\\Pictures\\LNPlayer\\sample_001.png</strong></div>
          <div class="design-dual-actions"><button @click="emit('action','成功状态预览：未实际写入文件')">预览成功反馈</button><button class="danger-outline" @click="emit('action','失败状态预览：示例目录不可写')">预览失败反馈</button></div>
        </template>
        <template v-else-if="kind==='relink'">
          <div class="design-alert warning"><FileVideo :size="22"/><div><strong>原文件暂时不可用</strong><p>{{demoName}}</p><small>上次位置：D:\\Videos\\Sample.mp4</small></div></div>
          <div class="design-drop-target"><FolderOpen :size="26"/><strong>选择文件以重新定位</strong><span>选择正确的视频文件后，桌面版会重新验证媒体并更新队列引用。</span><button @click="emit('action','文件选择器仅在 Qt 桌面版提供；此处为交互预览。')">选择替代文件</button></div>
          <p class="design-modal-note">在确认新文件可读取之前，不覆盖原路径；取消操作保留失效状态。</p>
        </template>
        <template v-else>
          <div class="design-about-mark">L</div><h3 class="design-centered">LNPlayer</h3><p class="design-centered muted">本地视频播放器</p>
          <div class="design-about-meta"><span>版本</span><strong>版本号由构建元数据提供</strong><span>构建类型</span><strong>Debug / Release（运行时读取）</strong><span>界面技术</span><strong>Qt Desktop · FFmpeg</strong><span>第三方许可</span><strong>随正式发行包提供许可清单</strong></div>
          <p class="design-modal-note"><Info :size="15"/> 当前为产品设计占位，不代表正式版本或许可证声明。</p>
        </template>
      </div>
      <footer class="design-modal-footer"><span>示例数据 · 不执行真实文件操作</span><button @click="emit('close')">关闭</button></footer>
    </section>
  </div>
</template>