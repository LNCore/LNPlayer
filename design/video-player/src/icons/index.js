import { defineComponent, h } from 'vue'

// LNPlayer original icon family. All geometry is authored for this product.
const drawings = {
  Play: ['M8 5.8 19 12 8 18.2Z'],
  Pause: ['M7.5 5.5h3.5v13H7.5z','M13 5.5h3.5v13H13z'],
  SkipBack: ['M5 5v14','M19 6 9 12l10 6z'],
  SkipForward: ['M19 5v14','M5 6l10 6-10 6z'],
  ListVideo: ['M3.5 6h3.5','M3.5 12h3.5','M3.5 18h3.5','M9 5.5h11v13H9z','m13 9 4 3-4 3z'],
  Subtitles: ['M4 6h16v12H4z','M7 10h4','M13 10h4','M7 14h3','M12 14h5'],
  AudioLines: ['M4 10v4','M8 6v12','M12 3v18','M16 7v10','M20 10v4'],
  Settings: ['M9.187 5.209 L9.841 3.006 L14.159 3.006 L14.813 5.209 L16.833 4.113 L19.887 7.167 L18.791 9.187 L20.994 9.841 L20.994 14.159 L18.791 14.813 L19.887 16.833 L16.833 19.887 L14.813 18.791 L14.159 20.994 L9.841 20.994 L9.187 18.791 L7.167 19.887 L4.113 16.833 L5.209 14.813 L3.006 14.159 L3.006 9.841 L5.209 9.187 L4.113 7.167 L7.167 4.113 Z','M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z'],
  MoreHorizontal: ['M5 12h.01','M12 12h.01','M19 12h.01'],
  FolderOpen: ['M3.5 7.5h6l2 2H20v8.8H4.2a.7.7 0 0 1-.7-.7z','M3.5 7.5V6.2c0-.4.3-.7.7-.7h5l2 2H17'],
  Repeat: ['M17 3.8 20.5 7 17 10.2','M4 10V8.2c0-.7.5-1.2 1.2-1.2h15.3','M7 20.2 3.5 17 7 13.8','M20 14v1.8c0 .7-.5 1.2-1.2 1.2H3.5'],
  X: ['m6 6 12 12','M18 6 6 18'],
  Check: ['m4.8 12.5 4.5 4.3L19.5 6.8'],
  Gauge: ['M4.2 17.5a9 9 0 1 1 15.6 0','M12 12l4.5-4','M7.2 17.5h9.6'],
  Film: ['M4 5.5h16v13H4z','M8 5.5v13','M16 5.5v13','M4 9h4','M16 9h4','M4 15h4','M16 15h4'],
  Info: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z','M12 10.5v5','M12 7.5h.1'],
  Camera: ['M4 8h3l1.5-2h7L17 8h3v10H4z','M12 10a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z'],
  FileVideo: ['M6 3.8h8l4 4v12.4H6z','M14 3.8v4h4','m10 11 5 3-5 3z'],
  AlertTriangle: ['m12 4 9 15.5H3z','M12 9v4.5','M12 16.5h.1'],
  Minus: ['M5 12h14'],
  Copy: ['M9 8h10v12H9z','M5 16V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v2'],
  Ratio: ['M2.5 7h8v10h-8z','M13.5 9h8v6h-8z'],
  RotateCw: ['M18 6a8 8 0 1 1 2 7','M20 13l-3.5-1m3.5 1-1.5 3'],
  Search: ['M10.8 4.5a6.3 6.3 0 1 0 0 12.6 6.3 6.3 0 0 0 0-12.6Z','m15.5 15.5 4.2 4.2'],
  Clock3: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z','M12 7v5h4'],
  Trash2: ['M4.5 7h15','M9 7V4.5h6V7','m7 7 .8 12h8.4L17 7','M10 10v6','M14 10v6'],
  Plus: ['M12 5v14','M5 12h14'],
  ChevronUp: ['m6 14 6-6 6 6'],
  ChevronDown: ['m6 10 6 6 6-6'],
  FolderSearch: ['M3.5 7.5h6l2 2h5','M3.5 7.5v9.8h7','M16.5 13a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z','m19 19.5 2 2'],
  Monitor: ['M3.5 5h17v12h-17z','M9 21h6','M12 17v4'],
  SlidersHorizontal: ['M4 6h5','M13 6h7','M9 3.8v4.4','M4 12h9','M17 12h3','M13 9.8v4.4','M4 18h3','M11 18h9','M7 15.8v4.4'],
  Captions: ['M4 5.5h16v10.5H9l-5 3.5z','M7.5 9.5h9','M7.5 13h6'],
  Keyboard: ['M3.5 6h17v12h-17z','M6 10h2','M11 10h2','M16 10h2','M6 13h2','M11 13h2','M16 13h2','M8 16h8'],
  PlayCircle: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z','m10 8 6 4-6 4z'],
  Palette: ['M12 3.5a8.5 8.5 0 1 0 0 17h1.2a2 2 0 0 0 1.3-3.5 1.6 1.6 0 0 1 1.1-2.8h1a2.9 2.9 0 0 0 2.9-2.9A8 8 0 0 0 12 3.5Z','M7.5 10h.01','M10 7.5h.01','M14.5 7.5h.01','M17 10h.01'],
  Settings2: ['M4 7h7','M15 7h5','M11 4.8v4.4','M4 17h3','M11 17h9','M7 14.8v4.4','M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z','M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z'],
  AlertCircle: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z','M12 8v4.5','M12 16h.1'],
  CheckCircle2: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z','m7.8 12.2 2.7 2.7 5.8-6.1'],
  RotateCcw: ['M6 6a8 8 0 1 0-2 7','M4 13l3.5-1m-3.5 1 1.5 3'],
  Volume2: ['M4 9h3l4-3.5v13L7 15H4z','M15 9a4 4 0 0 1 0 6','M17.5 6.5a8 8 0 0 1 0 11'],
  VolumeX: ['M4 9h3l4-3.5v13L7 15H4z','m15 9 5 6','m20 9-5 6'],
  Maximize: ['M4 9V4h5','M15 4h5v5','M20 15v5h-5','M9 20H4v-5'],
  Restore: ['M8 8V4h12v12h-4','M4 8h12v12H4z','M4 11h12'],
  Minimize: ['M4 4l5 5m-5 0h5V4','M20 4l-5 5m5 0h-5V4','M20 20l-5-5m5 0h-5v5','M4 20l5-5m-5 0h5v5'],
  WindowMinimize: ['M6.5 15.5v2h11v-2'],
  WindowMaximize: ['M5.5 5.5h13v13h-13z'],
  WindowClose: ['m7 7 10 10','m17 7L7 17'],
}

const compactDrawings = {
  ListVideo: ['M4 7h2.5','M4 12h2.5','M4 17h2.5','M9 6h11v12H9z','m13 9 4 3-4 3z'],
  Subtitles: ['M4 6h16v12H4z','M7 10h4','M13 10h4','M7 14h10'],
  AudioLines: ['M7 9v6','M12 5v14','M17 9v6'],
  MoreHorizontal: ['M5.5 12h.01','M12 12h.01','M18.5 12h.01'],
  Settings: ['M9.2 4.5h5.6l.7 2.1 1.8-.9 2 2-.9 1.8 2.1.7v5.6l-2.1.7.9 1.8-2 2-1.8-.9-.7 2.1H9.2l-.7-2.1-1.8.9-2-2 .9-1.8-2.1-.7v-5.6l2.1-.7-.9-1.8 2-2 1.8.9z','M12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z'],
  Volume2: ['M4 9h3l4-3v12l-4-3H4z','M15 9.5a3.5 3.5 0 0 1 0 5'],
  VolumeX: ['M4 9h3l4-3v12l-4-3H4z','m15 10 4 4','m19 10-4 4'],
  AlertTriangle: ['m12 4 9 15H3z','M12 9v5'],
  RotateCw: ['M18.5 7.5A7.5 7.5 0 1 0 19 14','M18.5 4.5v3.5H15'],
  FolderSearch: ['M3.5 7h6l2 2H17v9H4z','M15.5 13.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z','m17.3 17.3 2 2'],
  Keyboard: ['M3.5 6h17v12h-17z','M7 10h.1','M12 10h.1','M17 10h.1','M8 14h8'],
  Palette: ['M12 3.5a8.5 8.5 0 1 0 0 17h1a2 2 0 0 0 1.4-3.4 1.7 1.7 0 0 1 1.2-2.9h.7a2.7 2.7 0 0 0 2.7-2.7A8 8 0 0 0 12 3.5z','M8 9h.1','M12 7.5h.1','M16 9h.1'],
  AlertCircle: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z','M12 8v6'],
  RotateCcw: ['M5.5 7.5A7.5 7.5 0 1 1 5 14','M5.5 4.5v3.5H9'],
  Restore: ['M8 8V4.5h12v12h-3.5','M4 8h12v12H4z']
}

export const iconNames = Object.freeze(Object.keys(drawings))

export function createPlayerIcon(name) {
  if (!drawings[name]) throw new Error(`Unknown LNPlayer icon: ${name}`)
  return defineComponent({
    name: `Player${name}`,
    inheritAttrs: false,
    props: { size: { type: [Number, String], default: 24 } },
    setup(props, { attrs }) {
      return () => {
        const requestedSize = Number.parseFloat(props.size)
        const renderedSize = Number.isFinite(requestedSize) && requestedSize >= 12 ? requestedSize : 24
        const targetWeight = renderedSize <= 14 ? 1.5 : renderedSize <= 16 ? 1.58 : renderedSize <= 18 ? 1.66 : renderedSize <= 20 ? 1.73 : 1.8
        const opticalStroke = targetWeight * 24 / renderedSize
        const solidPaths = { Play: [0], Pause: [0, 1], SkipBack: [1], SkipForward: [1], PlayCircle: [1] }
        const paths = renderedSize <= 16 ? (compactDrawings[name] || drawings[name]) : drawings[name]
        return h('svg', {
        xmlns: 'http://www.w3.org/2000/svg',
        class: 'ln-icon',
        width: props.size, height: props.size, viewBox: '0 0 24 24',
        fill: 'none', stroke: 'currentColor', 'stroke-width': opticalStroke,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'aria-hidden': attrs['aria-label'] ? undefined : 'true',
        focusable: 'false', ...attrs
        }, paths.map((d, i) => h('path', solidPaths[name]?.includes(i)
          ? { key: i, d, fill: 'currentColor', stroke: 'none' }
          : { key: i, d })))
      }
    }
  })
}

export const {
  Play, Pause, SkipBack, SkipForward, ListVideo, Subtitles, AudioLines, Settings,
  MoreHorizontal, FolderOpen, Repeat, X, Check, Gauge, Film, Info, Camera,
  FileVideo, AlertTriangle, Minus, Copy, Ratio, RotateCw, Search, Clock3,
  Trash2, Plus, ChevronUp, ChevronDown, FolderSearch, Monitor, SlidersHorizontal,
  Captions, Keyboard, PlayCircle, Palette, Settings2, AlertCircle, RotateCcw,
  Volume2, VolumeX, Maximize, CheckCircle2, Restore, Minimize, WindowMinimize, WindowMaximize, WindowClose
} = Object.fromEntries(iconNames.map(name => [name, createPlayerIcon(name)]))
