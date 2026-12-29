/** 平板主页专用 iOS 风格图标：饱和渐变底色 + 白色语义符号，按工具路径取图 */

export type TabletToolIcon = {
  /** 渐变起始色（左上） */
  from: string;
  /** 渐变结束色（右下） */
  to: string;
  /** 白色符号 SVG（24×24，使用 currentColor） */
  svg: string;
};

const glyphAttrs =
  'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"';

const icons: Record<string, TabletToolIcon> = {
  /* Excalidraw：铅笔涂鸦 */
  '/whiteboard': {
    from: '#0EA5E9',
    to: '#1D4ED8',
    svg: `<svg ${glyphAttrs}>
  <path d="M17 3.5a2.1 2.1 0 0 1 3 3L7.5 19 3.5 20.5 5 16.5 17 3.5z" fill="rgba(255,255,255,.2)"/>
  <path d="M14.5 6l3 3"/>
</svg>`,
  },

  /* HTML 预览：浏览器窗口 + 代码括号 */
  '/preview-html': {
    from: '#06B6D4',
    to: '#0E7490',
    svg: `<svg ${glyphAttrs}>
  <rect x="2.8" y="4" width="18.4" height="16" rx="2.6" fill="rgba(255,255,255,.16)"/>
  <path d="M2.8 8.2h18.4"/>
  <path d="M9.6 11.2L7.2 13.6l2.4 2.4"/>
  <path d="M14.4 11.2l2.4 2.4-2.4 2.4"/>
  <path d="M13 10.6l-2 6"/>
</svg>`,
  },

  /* Git 图床：云 + 上传箭头 */
  '/github-image-host': {
    from: '#3B82F6',
    to: '#4338CA',
    svg: `<svg ${glyphAttrs}>
  <path d="M7.4 18.6h9.3a4.1 4.1 0 0 0 .5-8.2 5.5 5.5 0 0 0-10.5-1.1 4.7 4.7 0 0 0 .7 9.3z" fill="rgba(255,255,255,.18)"/>
  <path d="M12 16.2v-6.4"/>
  <path d="M9.3 12.4L12 9.7l2.7 2.7"/>
</svg>`,
  },

  /* SVG 预览：贝塞尔曲线 + 锚点 */
  '/svg-preview': {
    from: '#8B5CF6',
    to: '#6D28D9',
    svg: `<svg ${glyphAttrs}>
  <path d="M4.5 18.5C6.5 11 11 7.5 19.5 6" stroke-width="2.1"/>
  <rect x="2.4" y="16.4" width="4.2" height="4.2" rx="1.1" fill="currentColor" stroke="none"/>
  <rect x="17.4" y="3.9" width="4.2" height="4.2" rx="1.1" fill="currentColor" stroke="none"/>
  <path d="M7.5 12.5l2.6 2.6" stroke-width="1.6" stroke-dasharray="1.8 2.4"/>
</svg>`,
  },

  /* 文本编辑：文档 + 文字行 */
  '/text-editor': {
    from: '#F59E0B',
    to: '#C2410C',
    svg: `<svg ${glyphAttrs}>
  <path d="M6.2 3.2h8.6l4 4v12.2a1.8 1.8 0 0 1-1.8 1.8H6.2a1.8 1.8 0 0 1-1.8-1.8V5a1.8 1.8 0 0 1 1.8-1.8z" fill="rgba(255,255,255,.18)"/>
  <path d="M14.8 3.2v4h4"/>
  <path d="M8 11.6h7M8 15h4.6"/>
</svg>`,
  },

  /* 二维码识别：二维码 */
  '/qr-reader': {
    from: '#475569',
    to: '#0F172A',
    svg: `<svg ${glyphAttrs}>
  <rect x="3.2" y="3.2" width="7" height="7" rx="1.6"/>
  <rect x="5.4" y="5.4" width="2.6" height="2.6" rx=".5" fill="currentColor" stroke="none"/>
  <rect x="13.8" y="3.2" width="7" height="7" rx="1.6"/>
  <rect x="16" y="5.4" width="2.6" height="2.6" rx=".5" fill="currentColor" stroke="none"/>
  <rect x="3.2" y="13.8" width="7" height="7" rx="1.6"/>
  <rect x="5.4" y="16" width="2.6" height="2.6" rx=".5" fill="currentColor" stroke="none"/>
  <path d="M14 14h2.4M14 16.8h4.4M18.8 14v2.8M14 19.6h2.4M17.8 19.6H21M19.4 17.8v3" stroke-width="1.9"/>
</svg>`,
  },

  /* 在线抠图：虚线选区 + 人物 */
  '/image-matting': {
    from: '#D946EF',
    to: '#A21CAF',
    svg: `<svg ${glyphAttrs}>
  <path d="M4 7.2V5.6A1.6 1.6 0 0 1 5.6 4h1.6M16.8 4h1.6A1.6 1.6 0 0 1 20 5.6v1.6M20 16.8v1.6a1.6 1.6 0 0 1-1.6 1.6h-1.6M7.2 20H5.6A1.6 1.6 0 0 1 4 18.4v-1.6" stroke-width="1.9" stroke-dasharray="2.4 2.4"/>
  <circle cx="12" cy="9.4" r="2.9" fill="currentColor" stroke="none"/>
  <path d="M6.6 18.4c.8-3.1 2.9-4.7 5.4-4.7s4.6 1.6 5.4 4.7z" fill="currentColor" stroke="none"/>
</svg>`,
  },

  /* 拼图工坊：四宫格拼图 */
  '/pintu': {
    from: '#FB7185',
    to: '#E11D48',
    svg: `<svg ${glyphAttrs}>
  <rect x="3.4" y="3.4" width="7.8" height="7.8" rx="2" fill="currentColor" stroke="none"/>
  <rect x="12.8" y="3.4" width="7.8" height="7.8" rx="2" fill="rgba(255,255,255,.5)" stroke="none"/>
  <rect x="3.4" y="12.8" width="7.8" height="7.8" rx="2" fill="rgba(255,255,255,.5)" stroke="none"/>
  <rect x="12.8" y="12.8" width="7.8" height="7.8" rx="2" fill="currentColor" stroke="none"/>
</svg>`,
  },

  /* 文本转语音：喇叭 + 声波 */
  '/text-to-speech': {
    from: '#EC4899',
    to: '#BE185D',
    svg: `<svg ${glyphAttrs}>
  <path d="M4 9.6h2.8l4.4-3.6v12l-4.4-3.6H4a1.5 1.5 0 0 1-1.5-1.5v-1.8A1.5 1.5 0 0 1 4 9.6z" fill="currentColor" stroke="none"/>
  <path d="M15 9.2c1.2 1.7 1.2 4 0 5.6"/>
  <path d="M18 6.8c2.4 3 2.4 7.4 0 10.4"/>
</svg>`,
  },

  /* 图片转换：循环转换箭头 */
  '/image-convert': {
    from: '#0EA5E9',
    to: '#2563EB',
    svg: `<svg ${glyphAttrs}>
  <path d="M17 3.2l3.6 3.6-3.6 3.6"/>
  <path d="M3.4 10.4V9.4a2.6 2.6 0 0 1 2.6-2.6h14.6"/>
  <path d="M7 20.8l-3.6-3.6L7 13.6"/>
  <path d="M20.6 13.6v1a2.6 2.6 0 0 1-2.6 2.6H3.4"/>
</svg>`,
  },

  /* 图片去黑边：裁剪符号 */
  '/cut-image': {
    from: '#94A3B8',
    to: '#475569',
    svg: `<svg ${glyphAttrs}>
  <path d="M6.2 3v13.2a1.8 1.8 0 0 0 1.8 1.8H21"/>
  <path d="M17.8 21V7.8A1.8 1.8 0 0 0 16 6H3"/>
</svg>`,
  },

  /* GPT-SoVITS：麦克风 */
  '/gptsovits': {
    from: '#10B981',
    to: '#047857',
    svg: `<svg ${glyphAttrs}>
  <rect x="9" y="2.8" width="6" height="11" rx="3" fill="currentColor" stroke="none"/>
  <path d="M5.8 11.6a6.2 6.2 0 0 0 12.4 0"/>
  <path d="M12 17.8v3.2M8.8 21h6.4"/>
</svg>`,
  },

  /* 视频转音频：视频播放框 + 音符 */
  '/to-audio': {
    from: '#6366F1',
    to: '#3730A3',
    svg: `<svg ${glyphAttrs}>
  <rect x="2.6" y="4.6" width="12.6" height="11.2" rx="2.4" fill="rgba(255,255,255,.2)"/>
  <path d="M7.2 8.2l3.8 2.4-3.8 2.4z" fill="currentColor" stroke="none"/>
  <path d="M18.4 16.4V6.2l3.2-.9"/>
  <ellipse cx="16.4" cy="16.6" rx="2.2" ry="1.8" fill="currentColor" stroke="none"/>
</svg>`,
  },

  /* 无水印下载：下载箭头 + 托盘 */
  '/dy-download': {
    from: '#3F3F46',
    to: '#18181B',
    svg: `<svg ${glyphAttrs}>
  <path d="M12 3.4v11.4" stroke-width="2.2"/>
  <path d="M7.4 10.4L12 15l4.6-4.6" stroke-width="2.2"/>
  <path d="M4.4 16.4v2.2a2 2 0 0 0 2 2h11.2a2 2 0 0 0 2-2v-2.2" stroke-width="2.2"/>
</svg>`,
  },

  /* 抖音 Emoji：笑脸 */
  '/dy-emoji': {
    from: '#F59E0B',
    to: '#DB2777',
    svg: `<svg ${glyphAttrs}>
  <circle cx="12" cy="12" r="8.6"/>
  <circle cx="9" cy="10" r="1.15" fill="currentColor" stroke="none"/>
  <circle cx="15" cy="10" r="1.15" fill="currentColor" stroke="none"/>
  <path d="M8.3 14c1 1.7 2.2 2.5 3.7 2.5s2.7-.8 3.7-2.5"/>
</svg>`,
  },

  /* 抖音转链：链接 */
  '/dy-url': {
    from: '#0EA5E9',
    to: '#6366F1',
    svg: `<svg ${glyphAttrs}>
  <path d="M10.2 13.8a4.1 4.1 0 0 0 5.8.5l2.1-2.1a4.1 4.1 0 0 0-5.8-5.8l-1.2 1.2"/>
  <path d="M13.8 10.2a4.1 4.1 0 0 0-5.8-.5l-2.1 2.1a4.1 4.1 0 0 0 5.8 5.8l1.2-1.2"/>
</svg>`,
  },

  /* IKUN 键盘：键盘 */
  '/ikun-keyboard': {
    from: '#EAB308',
    to: '#B45309',
    svg: `<svg ${glyphAttrs}>
  <rect x="2.4" y="5.4" width="19.2" height="13.2" rx="2.8" fill="rgba(255,255,255,.18)"/>
  <path d="M6 9.4h1.1M9.1 9.4h1.1M12.2 9.4h1.1M15.3 9.4h1.1M17.9 9.4h.7M6 12.6h1.1M9.1 12.6h1.1M12.2 12.6h1.1M15.3 12.6h1.1M17.9 12.6h.7M8.2 15.8h7.6" stroke-width="1.9"/>
</svg>`,
  },
};

const fallback: TabletToolIcon = {
  from: '#64748B',
  to: '#334155',
  svg: `<svg ${glyphAttrs}>
  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" fill="rgba(255,255,255,.15)"/>
</svg>`,
};

export function getTabletToolIcon(path?: string): TabletToolIcon {
  const key = (path || '').trim();
  return icons[key] ?? fallback;
}
