# LNPlayer 视频播放器 UI 设计稿

本目录提供可运行、可交互的 Vue 3 桌面播放器设计原型。它是 Qt Widgets 最终实现的视觉与交互基准，不连接解码器或本地媒体，不代表 Qt 实机效果。

## 运行
`npm install` 后执行 `npm run dev`，按 Vite 输出地址打开浏览器。生产静态检查执行 `npm run build`。

## 技术
- Vue 3 Composition API + JavaScript
- Vite
- 原生 CSS 与集中设计 Token
- lucide-vue-next 图标
- 不使用路由、Pinia、后端或 UI 组件库

## 页面与组件
- `src/App.vue`：桌面窗口、视频画布、控制栏、菜单、OSD、全屏与快捷键
- `src/components/PlaylistPanel.vue`：播放队列、当前项、搜索和列表状态
- `src/components/SettingsPanel.vue`：设置窗口及十个设置分类
- `src/style.css`：设计 Token、组件样式、状态和响应式规则

## 原型边界
画面、播放列表与媒体参数均为视觉占位数据。按钮交互用于演示 UI 状态，不调用真实播放器能力。任何设置项在 Qt 落地前必须与项目真实能力核对，不能据此推断功能已实现。
