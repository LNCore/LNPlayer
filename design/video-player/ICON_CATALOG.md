# LNPlayer 原创图标目录与定稿审查表

版本：1.0  
图标母版：`src/icons/index.js`  
基础图标总数：48  
原则：只表达单一操作或对象语义；不得为填满工具栏而增加重复图标；最终图标不得引入第三方图标包。

## 1. 图标家族

| 家族 | 图标 | 语义与使用边界 |
|---|---|---|
| 播放传输 | Play、Pause、SkipBack、SkipForward、PlayCircle | 播放、暂停、上一项/后退、下一项/前进；PlayCircle 仅用于空态或播放入口，不与 Play 混用 |
| 队列与媒体 | ListVideo、Film、FileVideo、FolderOpen、FolderSearch | 播放队列、媒体内容、视频文件、打开位置、重新定位失效文件 |
| 音视频轨道 | Subtitles、Captions、AudioLines、Volume2、VolumeX | 字幕轨道、字幕显示、音轨/音频频谱语义、音量、静音 |
| 播放策略 | Repeat、Gauge、Clock3、Ratio、RotateCw、RotateCcw | 循环策略、速度、时间、画面比例、顺时针/逆时针操作；不得将 RotateCw/RotateCcw 用于刷新 |
| 画面与窗口 | Monitor、Maximize、Restore、Minimize、WindowMinimize、WindowMaximize、WindowClose | 显示设备、窗口状态；窗口控制符号不得与画面缩放符号互换 |
| 设置与调整 | Settings、Settings2、SlidersHorizontal、Palette | 全局设置入口、分组设置、连续参数调整、外观主题 |
| 通用动作 | MoreHorizontal、X、Check、Minus、Copy、Search、Trash2、Plus、ChevronUp、ChevronDown、Keyboard | 更多、关闭/移除、确认、减号、复制、搜索、删除、新增、排序、键盘 |
| 状态反馈 | Info、AlertTriangle、AlertCircle、CheckCircle2 | 信息、警告、错误/提示、成功；警告与错误必须通过文案和色彩共同区分 |

## 2. 逐图标视觉门禁

每个图标在进入正式 UI 前，必须完成以下项目：

- [ ] 24×24 母版路径检查：viewBox、路径闭合、无意外重叠、无多余控制点。
- [ ] 14、16、18、20、24、32 px 实际浏览器栅格化截图。
- [ ] 浅色背景、深色背景、品牌红背景的对比度检查。
- [ ] 默认、悬停、按下、焦点、禁用、选中六种实际组件状态检查。静态色块样本不能替代真实按钮状态。
- [ ] 与同家族图标并排检查视觉重量、端点、圆角、留白和光学居中。
- [ ] 语义识别评分与小尺寸表现评分均不低于 4/5；总分不低于 22/25。
- [ ] 对无障碍名称、tooltip 和禁用态行为进行组件级检查。

## 3. 已知需要重点复核的图标

| 图标 | 风险 | 修订要求 |
|---|---|---|
| Settings | 复杂齿轮在 14/16 px 易糊 | 使用 compact path，并验证中心孔未闭合 |
| MoreHorizontal | 三点过小或间距不均 | 检查 14 px 下点的可见性和重心 |
| ListVideo | 多线与播放三角信息密集 | compact 版本优先保证队列轮廓 |
| AudioLines | 易被误读为均衡器或声道图 | 在音轨入口使用明确文字标签 |
| WindowMinimize | 仅一条基线 | 不得叠加双线或误用 Minus |
| RotateCw / RotateCcw | 易与刷新/撤销混淆 | 只用于画面旋转，并配文字或菜单语义 |
| AlertCircle / AlertTriangle | 错误等级语义相近 | 由状态文案和状态色共同区分 |

## 4. 小尺寸专用路径与状态预览

- 14–16px 使用专用 compact path 的图标：ListVideo、Subtitles、AudioLines、MoreHorizontal、Settings、Volume2、VolumeX、AlertTriangle、RotateCw、FolderSearch、Keyboard、Palette、AlertCircle、RotateCcw、Restore。
- 其余图标使用母版路径并按目标尺寸进行描边光学补偿；不得仅因尺寸小就机械压缩或删减语义结构。
- 审查面板状态样本必须使用真实按钮交互：`:hover`、`:active`、`:focus-visible`、原生 `disabled` 和 `aria-pressed`。静态模拟色块不能作为交互状态验收证据。
- 选中态只用于具有切换语义的控件；普通动作图标不得长期显示选中态。

## 5. 当前状态

48 个图标已存在原创 SVG 路径和具名导出；其中 15 个高频/高密度图标具备 compact 变体，其余使用母版路径与光学描边补偿。这仅证明资产存在，不等于逐项视觉定稿。审查面板提供尺寸与静态状态样本，真实控件状态截图、跨 DPI 栅格化、语义识别测试仍需逐项完成。未经这些证据，不得将图标标记为最终验收通过。
