/** 首页工具卡片专用自绘彩色图标（24×24），按工具路径取图 */

const svgs: Record<string, string> = {
  /* Excalidraw 手绘涂鸦 */
  '/whiteboard': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="3.2" y="4.2" width="17.6" height="15.6" rx="2.2" fill="#E0F2FE" fill-opacity=".75" stroke="#0284C7" stroke-width="1.5"/>
  <path d="M6.6 14.4c1.6-2.8 3.2 1.8 4.8-.8s3.2 1.8 4.8-.8" stroke="#0284C7" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M6.6 9.4h4.8" stroke="#7DD3FC" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="17" cy="8.4" r="1.6" fill="#FBBF24" stroke="#D97706" stroke-width="1.1"/>
</svg>`,

  /* HTML 预览 */
  '/preview-html': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="2.8" y="4" width="18.4" height="16" rx="2.2" fill="#ECFEFF" fill-opacity=".8" stroke="#0891B2" stroke-width="1.5"/>
  <path d="M2.8 8h18.4" stroke="#0891B2" stroke-width="1.4"/>
  <circle cx="5.6" cy="6" r=".8" fill="#F472B6"/>
  <circle cx="7.8" cy="6" r=".8" fill="#FBBF24"/>
  <path d="M9.2 11.4L7.2 13.8l2 2.4" stroke="#0E7490" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14.8 11.4l2 2.4-2 2.4" stroke="#0E7490" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M13 10.8l-2 7" stroke="#F472B6" stroke-width="1.5" stroke-linecap="round"/>
</svg>`,

  /* Git 图床 */
  '/github-image-host': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M8 17.6h9.2a3.6 3.6 0 0 0 .4-7.2A5 5 0 0 0 8.1 9.1 3.4 3.4 0 0 0 8 17.6z" fill="#DBEAFE" fill-opacity=".8" stroke="#2563EB" stroke-width="1.5"/>
  <rect x="9.4" y="10.4" width="5.6" height="4.4" rx=".9" fill="#FDE68A" fill-opacity=".85" stroke="#D97706" stroke-width="1.1"/>
  <path d="M10 13.9l1.5-1.6 1.1 1.2 1.3-1.7 1.1 2.1z" fill="#D97706"/>
</svg>`,

  /* SVG 预览 */
  '/svg-preview': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M5 19l4.4-8.6 4 5.4L19 8" stroke="#6366F1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="5" cy="19" r="1.9" fill="#C7D2FE" stroke="#4F46E5" stroke-width="1.2"/>
  <circle cx="9.4" cy="10.4" r="1.9" fill="#A5B4FC" stroke="#4F46E5" stroke-width="1.2"/>
  <circle cx="13.4" cy="15.8" r="1.9" fill="#818CF8" stroke="#4338CA" stroke-width="1.2"/>
  <circle cx="19" cy="8" r="1.9" fill="#FBCFE8" stroke="#DB2777" stroke-width="1.2"/>
</svg>`,

  /* 文本编辑 */
  '/text-editor': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H16v18H6.5A2.5 2.5 0 0 1 4 18.5z" fill="#FEF3C7" fill-opacity=".8" stroke="#D97706" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M16 3h1.5A2.5 2.5 0 0 1 20 5.5v13a2.5 2.5 0 0 1-2.5 2.5H16" stroke="#B45309" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M7.4 8.6h5.6M7.4 12h5.6M7.4 15.4h3.8" stroke="#B45309" stroke-width="1.4" stroke-linecap="round"/>
</svg>`,

  /* 二维码识别 */
  '/qr-reader': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="3.2" y="3.2" width="7" height="7" rx="1.4" fill="#BAE6FD" fill-opacity=".85" stroke="#0284C7" stroke-width="1.4"/>
  <rect x="5.4" y="5.4" width="2.6" height="2.6" rx=".5" fill="#0284C7"/>
  <rect x="13.8" y="3.2" width="7" height="7" rx="1.4" fill="#FBCFE8" fill-opacity=".85" stroke="#DB2777" stroke-width="1.4"/>
  <rect x="16" y="5.4" width="2.6" height="2.6" rx=".5" fill="#DB2777"/>
  <rect x="3.2" y="13.8" width="7" height="7" rx="1.4" fill="#FDE68A" fill-opacity=".85" stroke="#D97706" stroke-width="1.4"/>
  <rect x="5.4" y="16" width="2.6" height="2.6" rx=".5" fill="#D97706"/>
  <path d="M13.8 13.8h2.2M13.8 16.6h3.4M18.6 20.8h2.2M17.4 18.6v2.2" stroke="#64748B" stroke-width="1.4" stroke-linecap="round"/>
</svg>`,

  /* 在线抠图 */
  '/image-matting': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="2.8" y="4.4" width="18.4" height="15.2" rx="2.2" fill="#F5F3FF" fill-opacity=".8" stroke="#8B5CF6" stroke-width="1.4" stroke-dasharray="3 2.4"/>
  <circle cx="12" cy="9.4" r="2.5" fill="#C4B5FD" stroke="#7C3AED" stroke-width="1.3"/>
  <path d="M7.6 17.6c.6-3 2.3-4.6 4.4-4.6s3.8 1.6 4.4 4.6z" fill="#C4B5FD" stroke="#7C3AED" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M18.4 14.6l2.4-2.4M20.8 12.2v2.4M20.8 12.2h-2.4" stroke="#A78BFA" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,

  /* 拼图工坊 */
  '/pintu': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M4.6 5.4h5a1.6 1.6 0 1 1 3.2 0h5a1.8 1.8 0 0 1 1.8 1.8v5a1.6 1.6 0 1 0 0 3.2v5a1.8 1.8 0 0 1-1.8 1.8h-5a1.6 1.6 0 1 0-3.2 0h-5a1.8 1.8 0 0 1-1.8-1.8v-5a1.6 1.6 0 1 0 0-3.2v-5A1.8 1.8 0 0 1 4.6 5.4z" fill="#DDD6FE" fill-opacity=".85" stroke="#6D28D9" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M8.4 10.4h7.2M8.4 14h4.4" stroke="#7C3AED" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M17.8 3.4l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="#38BDF8" stroke="#0284C7" stroke-width="1" stroke-linejoin="round"/>
</svg>`,

  /* 文本转语音 */
  '/text-to-speech': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M4 5.6h16a1.6 1.6 0 0 1 1.6 1.6v8.4a1.6 1.6 0 0 1-1.6 1.6h-9.6L6 20.6v-3.4H4a1.6 1.6 0 0 1-1.6-1.6V7.2A1.6 1.6 0 0 1 4 5.6z" fill="#FCE7F3" fill-opacity=".9" stroke="#DB2777" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M7.2 9.6v3M9.6 8.4v5.2M12 9.6v3M14.4 8.4v5.2M16.8 9.6v3" stroke="#DB2777" stroke-width="1.4" stroke-linecap="round"/>
</svg>`,

  /* 图片转换 */
  '/image-convert': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="2.6" y="3.8" width="9.4" height="9.4" rx="1.8" fill="#DBEAFE" fill-opacity=".85" stroke="#2563EB" stroke-width="1.4"/>
  <path d="M3.4 11.4l2.6-2.8 2 2.1 2.1-2.5 1.5 2.2" stroke="#1D4ED8" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="12" y="9.6" width="9.4" height="9.4" rx="1.8" fill="#FCE7F3" fill-opacity=".85" stroke="#DB2777" stroke-width="1.4"/>
  <path d="M12.8 17.2l2.6-2.8 2 2.1 2.1-2.5 1.5 2.2" stroke="#BE185D" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M9.4 19.8h5.2M12 17.6v4.4" stroke="#F59E0B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,

  /* 图片去黑边 */
  '/cut-image': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="3" y="5" width="18" height="14" rx="2.2" fill="#F1F5F9" fill-opacity=".9" stroke="#475569" stroke-width="1.4"/>
  <path d="M3 6.6a1.6 1.6 0 0 1 1.6-1.6h14.8A1.6 1.6 0 0 1 21 6.6v1.6H3z" fill="#0F172A" fill-opacity=".85"/>
  <path d="M3 15.8h18v1.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.4z" fill="#0F172A" fill-opacity=".85"/>
  <path d="M12 8.6l3 3-3 3-3-3z" fill="#FBBF24" stroke="#D97706" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M6.4 11.6h1.6M16 11.6h1.6" stroke="#94A3B8" stroke-width="1.3" stroke-linecap="round"/>
</svg>`,

  /* GPT-SoVITS */
  '/gptsovits': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="6.5" y="6.5" width="11" height="11" rx="2.4" fill="#D1FAE5" fill-opacity=".9" stroke="#059669" stroke-width="1.5"/>
  <rect x="9.6" y="9.6" width="4.8" height="4.8" rx="1.2" fill="#34D399" stroke="#047857" stroke-width="1.2"/>
  <path d="M9.5 3.6v2.9M14.5 3.6v2.9M9.5 17.5v2.9M14.5 17.5v2.9M3.6 9.5h2.9M3.6 14.5h2.9M17.5 9.5h2.9M17.5 14.5h2.9" stroke="#10B981" stroke-width="1.5" stroke-linecap="round"/>
</svg>`,

  /* 视频转音频 */
  '/to-audio': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="2.8" y="5" width="12.4" height="14" rx="2.2" fill="#EDE9FE" fill-opacity=".85" stroke="#7C3AED" stroke-width="1.4"/>
  <path d="M2.8 8.6h12.4M2.8 15.4h12.4" stroke="#7C3AED" stroke-width="1.3"/>
  <path d="M5.4 5.4v3.2M5.4 11.4v4M8.6 5.4v3.2M8.6 11.4v4" stroke="#A78BFA" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M17.6 10v4M20.2 7.8v8.4" stroke="#F472B6" stroke-width="1.8" stroke-linecap="round"/>
</svg>`,

  /* 无水印下载 */
  '/dy-download': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="2.4" y="2.4" width="13.2" height="13.2" rx="3.4" fill="#111827"/>
  <g transform="translate(9 9) scale(.5) translate(-12 -12)">
    <path transform="translate(-0.55 -0.35)" fill="#25F4EE" d="M14.1 6c.55 1.85 1.85 3.2 3.65 3.55V12.1c-1.35-.15-2.55-.65-3.5-1.4v5.35A4.05 4.05 0 1 1 9.2 12c.3 0 .6.03.9.1v2.2a1.9 1.9 0 1 0 1.35 1.8V6h2.65z"/>
    <path transform="translate(0.55 0.35)" fill="#FE2C55" d="M14.1 6c.55 1.85 1.85 3.2 3.65 3.55V12.1c-1.35-.15-2.55-.65-3.5-1.4v5.35A4.05 4.05 0 1 1 9.2 12c.3 0 .6.03.9.1v2.2a1.9 1.9 0 1 0 1.35 1.8V6h2.65z"/>
    <path fill="#fff" d="M14.1 6c.55 1.85 1.85 3.2 3.65 3.55V12.1c-1.35-.15-2.55-.65-3.5-1.4v5.35A4.05 4.05 0 1 1 9.2 12c.3 0 .6.03.9.1v2.2a1.9 1.9 0 1 0 1.35 1.8V6h2.65z"/>
  </g>
  <path d="M18.6 11.6v6.2M16 15.4l2.6 2.6 2.6-2.6" stroke="#0EA5E9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14.6 20.6h8" stroke="#F472B6" stroke-width="1.8" stroke-linecap="round"/>
</svg>`,

  /* 抖音 Emoji */
  '/dy-emoji': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="9.8" cy="9.8" r="7" fill="#FDE68A" fill-opacity=".9" stroke="#D97706" stroke-width="1.5"/>
  <circle cx="7.6" cy="8.4" r=".95" fill="#78350F"/>
  <circle cx="12" cy="8.4" r=".95" fill="#78350F"/>
  <path d="M7 12a3.4 3.4 0 0 0 5.6 0" stroke="#78350F" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="17.8" cy="17.2" r="3.8" fill="#FBCFE8" fill-opacity=".95" stroke="#DB2777" stroke-width="1.3"/>
  <path d="M15.9 16.4h1.5l.6.9 1.1-1.4.5 1.9" stroke="#DB2777" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,

  /* 抖音转链 */
  '/dy-url': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M10.4 13.6a3.6 3.6 0 0 0 5.4.4l1.9-1.9a3.6 3.6 0 0 0-5.1-5.1l-1.1 1.1" stroke="#0EA5E9" stroke-width="1.7" stroke-linecap="round"/>
  <path d="M13.6 10.4a3.6 3.6 0 0 0-5.4-.4l-1.9 1.9a3.6 3.6 0 0 0 5.1 5.1l1.1-1.1" stroke="#F472B6" stroke-width="1.7" stroke-linecap="round"/>
  <path d="M15.6 4.6l1.2 2.4 2.4 1.2-2.4 1.2-1.2 2.4-1.2-2.4-2.4-1.2 2.4-1.2z" fill="#FDE68A" stroke="#D97706" stroke-width="1.1" stroke-linejoin="round"/>
</svg>`,

  /* IKUN 键盘 */
  '/ikun-keyboard': `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="8" cy="5.4" r="2.6" fill="#FDE68A" stroke="#D97706" stroke-width="1.3"/>
  <path d="M6.6 3.2c.5-1 1.6-1 2.2-.4" stroke="#EF4444" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M10 5.9l1.5.9-1.5.9z" fill="#F59E0B" stroke="#B45309" stroke-width=".9" stroke-linejoin="round"/>
  <circle cx="7" cy="5.2" r=".35" fill="#78350F"/>
  <circle cx="9" cy="5.2" r=".35" fill="#78350F"/>
  <rect x="2.6" y="9" width="18.8" height="11" rx="2.4" fill="#FEF3C7" fill-opacity=".85" stroke="#D97706" stroke-width="1.5"/>
  <path d="M6 12.6h1.6M10 12.6h1.6M14 12.6h1.6M18 12.6h.8M6 15.8h1.6M10 15.8h1.6M14 15.8h1.6M18 15.8h.8" stroke="#B45309" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M9 18.4h6" stroke="#B45309" stroke-width="1.5" stroke-linecap="round"/>
</svg>`,
};

const fallback = `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="3.5" y="8" width="17" height="11.5" rx="2" fill="#94A3B8" fill-opacity=".35" stroke="#475569" stroke-width="1.5"/>
  <path d="M8 8V6.5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2V8" stroke="#475569" stroke-width="1.5"/>
  <path d="M3.5 12.5h17" stroke="#64748B" stroke-width="1.4"/>
  <rect x="10" y="11.2" width="4" height="2.4" rx=".6" fill="#F59E0B"/>
</svg>`;

export function getHomeToolIconSvg(path?: string) {
  const key = (path || '').trim();
  return svgs[key] ?? fallback;
}
