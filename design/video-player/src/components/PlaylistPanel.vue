<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Search, ListVideo, Film, Clock3, X, Trash2, Plus, ChevronUp, ChevronDown, AlertTriangle, FolderSearch } from '../icons/index.js'
const props=defineProps({items:{type:Array,required:true},allCount:{type:Number,default:0},totalDuration:{type:Number,default:0},currentId:{type:Number,default:null},search:{type:String,default:''},isPrototype:{type:Boolean,default:false}})
const emit=defineEmits(['update:search','select','remove','clear','add-demo','close','move','remove-selected','relink','reorder'])
const total=computed(()=>props.totalDuration||props.items.reduce((n,x)=>n+x.duration,0))
const selected=ref([]),draggedId=ref(null),contextItemId=ref(null)
function time(s){const h=Math.floor(s/3600),m=Math.floor(s%3600/60),sec=s%60;return h?[h,m,sec].map(v=>String(v).padStart(2,'0')).join(':'):[m,sec].map(v=>String(v).padStart(2,'0')).join(':')}
function toggleSelected(id){selected.value=selected.value.includes(id)?selected.value.filter(x=>x!==id):[...selected.value,id]}
function selectVisible(){const ids=props.items.map(x=>x.id);selected.value=ids.every(id=>selected.value.includes(id))?selected.value.filter(id=>!ids.includes(id)):[...new Set([...selected.value,...ids])]}
function startDrag(event,item){if(item.availability==='missing'){event.preventDefault();return}draggedId.value=item.id;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',String(item.id))}
function dropOn(targetId){if(draggedId.value!==null&&draggedId.value!==targetId)emit('reorder',draggedId.value,targetId);draggedId.value=null}
function openContext(event,item){contextItemId.value=item.id;nextTick(()=>document.querySelector('.queue-context-menu button:not(:disabled)')?.focus())}
function onOutsideClick(event){if(!event.target.closest('.playlist-panel'))contextItemId.value=null}
onMounted(()=>document.addEventListener('click',onOutsideClick))
onBeforeUnmount(()=>document.removeEventListener('click',onOutsideClick))
watch(()=>props.search,()=>{selected.value=[]})
watch(()=>props.items.map(x=>x.id),ids=>{selected.value=selected.value.filter(id=>ids.includes(id))})
</script>
<template>
  <aside class="playlist-panel">
    <header class="playlist-header"><div><div class="playlist-heading">播放队列 <span class="queue-count">{{ allCount }}</span></div><p>当前会话 · 不会修改原文件</p></div><button class="quiet-icon" aria-label="关闭播放列表" title="关闭" @click="emit('close')"><X :size="16"/></button></header>
    <div class="playlist-actions"><span class="section-eyebrow">播放列表</span><div><button v-if="isPrototype" class="quiet-icon" title="载入演示队列" aria-label="载入演示队列" @click="emit('add-demo')"><Plus :size="16"/></button><button class="quiet-icon" title="清空队列" aria-label="清空队列" :disabled="!allCount" @click="emit('clear')"><Trash2 :size="16"/></button></div></div>
    <div v-if="items.length" class="queue-bulk"><label><input type="checkbox" :checked="selected.length===items.length&&items.length>0" @change="selectVisible"/> 全选当前结果</label><button :disabled="!selected.length" @click="emit('remove-selected',selected);selected=[]">移除所选（{{selected.length}}）</button></div>
    <label class="queue-search"><Search :size="16"/><input :value="search" placeholder="搜索队列中的视频" aria-label="搜索队列" @input="emit('update:search',$event.target.value)"/><button v-if="search" aria-label="清除搜索" @click="emit('update:search','')"><X :size="14"/></button></label>
    <div class="queue-summary"><span>视频 <b>{{ allCount }}</b></span><span>筛选结果 <b>{{ items.length }}</b></span></div>
    <div class="queue-list" role="list" @click="contextItemId=null">
      <div v-for="(item,index) in items" :key="item.id" class="queue-item" :draggable="item.availability!=='missing'" @dragstart="startDrag($event,item)" @dragover.prevent @drop.prevent.stop="dropOn(item.id)" @dragend="draggedId=null" :class="{active:currentId===item.id,selected:selected.includes(item.id),missing:item.availability==='missing'}" role="listitem" @contextmenu.prevent.stop="openContext($event,item)">
        <label class="queue-select" :aria-label="'选择 '+item.name"><input type="checkbox" :checked="selected.includes(item.id)" @click.stop @change="toggleSelected(item.id)"/></label>
        <button class="queue-item-main" :disabled="item.availability==='missing'" @click="emit('select',item)">
          <span class="queue-thumb"><AlertTriangle v-if="item.availability==='missing'" :size="16"/><Film v-else-if="currentId!==item.id" :size="16"/><span v-else class="equalizer"><i></i><i></i><i></i></span></span>
          <span class="queue-copy"><strong>{{ item.name }}</strong><small v-if="item.availability==='missing'" class="queue-item-warning">文件不可用 · {{item.missingReason||'需要重新定位'}}</small><small v-else>{{ item.resolution }} <span>·</span> {{ item.size }}</small></span>
          <span class="queue-duration">{{ time(item.duration) }}</span>
        </button>
        <div class="queue-item-tools"><button v-if="item.availability==='missing'" class="queue-move" :aria-label="'重新定位 '+item.name" title="重新定位文件" @click="emit('relink',item)"><FolderSearch :size="14"/></button><button class="queue-move" :disabled="index===0" :aria-label="'上移 '+item.name" title="上移" @click="emit('move',item.id,-1,items.map(x=>x.id))"><ChevronUp :size="14"/></button><button class="queue-move" :disabled="index===items.length-1" :aria-label="'下移 '+item.name" title="下移" @click="emit('move',item.id,1,items.map(x=>x.id))"><ChevronDown :size="14"/></button><button class="queue-remove" :aria-label="'从队列移除 '+item.name" title="从队列移除" @click="emit('remove',item)"><X :size="14"/></button></div>
        <div v-if="contextItemId===item.id" class="queue-context-menu" @click.stop @keydown.esc.stop.prevent="contextItemId=null"><button v-if="item.availability!=='missing'" @click="emit('select',item);contextItemId=null">播放</button><button v-if="item.availability==='missing'" @click="emit('relink',item);contextItemId=null">重新定位文件</button><button @click="emit('remove',item);contextItemId=null">从队列移除</button></div>
      </div>
      <div v-if="!items.length" class="queue-empty"><div class="queue-empty-icon"><ListVideo :size="24"/></div><b>{{ search?'没有匹配的视频':'播放队列为空' }}</b><p>{{ search?'尝试其他关键词，或清除搜索条件。':'打开视频后，文件会显示在当前播放队列中。' }}</p><button v-if="search" class="text-action" @click="emit('update:search','')">清除搜索</button><button v-else-if="isPrototype" class="small-primary" @click="emit('add-demo')"><Plus :size="14"/> 载入演示队列</button></div>
    </div>
    <footer class="queue-footer"><span><Film :size="14"/> {{ allCount }} 个视频</span><span><Clock3 :size="14"/> {{ allCount?time(total):'—' }}</span></footer>
  </aside>
</template>