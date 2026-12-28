(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const stage = $("#videoStage"), menu = $("#contextMenu"), osd = $("#osd");
  let playing = false, muted = false, lastVolume = 68, osdTimer = 0;
  const showOsd = (message) => {
    osd.textContent = message; osd.classList.add("visible");
    clearTimeout(osdTimer); osdTimer = setTimeout(() => osd.classList.remove("visible"), 1350);
  };
  const setPlaying = (value) => {
    playing = value; stage.classList.toggle("playing", playing);
    $("#playToggle").setAttribute("aria-label", playing ? "暂停" : "播放");
    $("#playToggle").title = playing ? "暂停" : "播放";
    $("#centerPlay").style.opacity = playing ? "0" : "";
    showOsd(playing ? "正在播放" : "已暂停");
  };
  $("#playToggle").addEventListener("click", () => setPlaying(!playing));
  $("#centerPlay").addEventListener("click", () => setPlaying(!playing));
  stage.addEventListener("dblclick", () => toggleFullscreen());
  stage.addEventListener("contextmenu", (e) => {
    e.preventDefault(); menu.classList.add("open"); menu.setAttribute("aria-hidden","false");
    const r=stage.getBoundingClientRect(); menu.style.left=Math.min(e.clientX-r.left,r.width-232)+"px"; menu.style.top=Math.min(e.clientY-r.top,r.height-300)+"px";
  });
  const closeMenu=()=>{menu.classList.remove("open");menu.setAttribute("aria-hidden","true")};
  document.addEventListener("click",e=>{if(!menu.contains(e.target))closeMenu()});
  menu.addEventListener("click",e=>{
    const b=e.target.closest("button"); if(!b)return;
    const action=b.dataset.action;
    if(action==="play")setPlaying(!playing);
    if(action==="playlist")togglePlaylist();
    if(action==="settings")openSettings();
    if(action==="fullscreen")toggleFullscreen();
    if(b.dataset.submenu){const map={aspect:"画面比例：自动",subtitle:"字幕：中文",audio:"音轨：默认"};showOsd(map[b.dataset.submenu])}
    closeMenu();
  });
  const timeline=$("#timeline"), progress=$("#timelineProgress");
  function seek(e){const r=timeline.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));progress.style.width=(p*100)+"%";const sec=Math.round(p*6138);$("#currentTime").textContent=fmt(sec);timeline.setAttribute("aria-valuenow",sec)}
  function fmt(n){return [Math.floor(n/3600),Math.floor(n%3600/60),n%60].map(v=>String(v).padStart(2,"0")).join(":")}
  timeline.addEventListener("click",e=>{seek(e);showOsd("跳转至 "+$("#currentTime").textContent)});
  timeline.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();const v=Number(timeline.getAttribute("aria-valuenow"))+(e.key==="ArrowRight"?10:-10);const sec=Math.max(0,Math.min(6138,v));progress.style.width=(sec/6138*100)+"%";timeline.setAttribute("aria-valuenow",sec);$("#currentTime").textContent=fmt(sec)}});
  $("#volume").addEventListener("input",e=>{lastVolume=Number(e.target.value);if(lastVolume)muted=false;$("#volumeValue").textContent=(muted?0:lastVolume)+"%";showOsd("音量 "+(muted?0:lastVolume)+"%")});
  $("#muteBtn").addEventListener("click",()=>{muted=!muted;if(!muted&&lastVolume===0)lastVolume=68;$("#volume").value=muted?0:lastVolume;$("#volumeValue").textContent=(muted?0:lastVolume)+"%";showOsd(muted?"已静音":"取消静音")});
  const popActions={speedBtn:["播放速度：1.0×","播放速度：0.5×","播放速度：1.25×","播放速度：1.5×","播放速度：2.0×"],subtitleBtn:["字幕：关闭","字幕：中文","字幕：English"],audioBtn:["音轨：默认","音轨：立体声"],aspectBtn:["画面比例：自动","画面比例：16:9","画面比例：4:3","画面比例：原始比例"]};
  Object.entries(popActions).forEach(([id,items])=>$("#"+id).addEventListener("click",()=>showOsd(items[1])));
  function togglePlaylist(){const p=$("#playlistPanel");p.classList.toggle("collapsed");$("#playlistToggle").classList.toggle("active",!p.classList.contains("collapsed"))}
  $("#playlistToggle").addEventListener("click",togglePlaylist);
  $$(".playlist-item").forEach((item)=>item.addEventListener("click",()=>{$$(".playlist-item").forEach(x=>x.classList.remove("current"));item.classList.add("current");showOsd("已切换："+$("strong",item).textContent)}));
  $("#playlistMore").addEventListener("click",()=>showOsd("播放列表操作"));
  $("#fullscreenBtn").addEventListener("click",toggleFullscreen);
  async function toggleFullscreen(){try{if(!document.fullscreenElement)await $("#desktop").requestFullscreen();else await document.exitFullscreen()}catch(e){showOsd("当前环境不支持全屏预览")}}
  const backdrop=$("#settingsBackdrop");
  function openSettings(){backdrop.classList.add("open");backdrop.setAttribute("aria-hidden","false");$(".settings-nav-item.selected")?.focus()}
  function closeSettings(){backdrop.classList.remove("open");backdrop.setAttribute("aria-hidden","true")}
  $("#settingsBtn").addEventListener("click",openSettings);
  $$(".close-settings").forEach(b=>b.addEventListener("click",closeSettings));
  backdrop.addEventListener("click",e=>{if(e.target===backdrop)closeSettings()});
  $$(".settings-nav-item").forEach(b=>b.addEventListener("click",()=>{$$(".settings-nav-item").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");$$(".settings-page").forEach(p=>p.classList.toggle("hidden",p.dataset.settingsPage!==b.dataset.page))}));
  $("#applySettings").addEventListener("click",()=>{closeSettings();showOsd("设置已应用（原型状态）")});
  $("#restoreDefaults").addEventListener("click",()=>{$$(".settings-page input[type=checkbox]").forEach(x=>x.checked=x.defaultChecked);showOsd("已恢复示例默认值")});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"){closeMenu();closeSettings()}
    if(e.code==="Space"&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();setPlaying(!playing)}
    if(e.key.toLowerCase()==="f"&&!e.ctrlKey)toggleFullscreen();
    if(e.key.toLowerCase()==="m")$("#muteBtn").click();
    if(e.key==="F8")togglePlaylist();
  });
})();