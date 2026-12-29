<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">SVG 预览</span>
        <nav class="menubar__menus" aria-label="菜单">
          <span>文件</span>
          <span>编辑</span>
          <span>显示</span>
          <span>窗口</span>
          <span>帮助</span>
        </nav>
      </div>

      <div class="menubar__right">
        <NuxtLink to="/home" class="menubar__link">主页</NuxtLink>

        <div class="menubar__icons" aria-hidden="true">
          <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
            <path
              d="M1 4.6a12.5 12.5 0 0 1 16 0"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <path
              d="M3.9 7.6a8.2 8.2 0 0 1 10.2 0"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <path
              d="M6.7 10.5a3.9 3.9 0 0 1 4.6 0"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <circle cx="9" cy="12.3" r="1.2" fill="currentColor" />
          </svg>

          <svg width="25" height="13" viewBox="0 0 25 13" fill="none">
            <rect
              x="0.75"
              y="0.75"
              width="21"
              height="11.5"
              rx="3.25"
              stroke="currentColor"
              stroke-opacity=".5"
              stroke-width="1.5"
            />
            <rect x="2.5" y="2.5" width="15" height="8" rx="1.8" fill="currentColor" />
            <path d="M23.5 4.5v4a2.2 2.2 0 0 0 0-4z" fill="currentColor" fill-opacity=".5" />
          </svg>
        </div>

        <div class="menubar__time">{{ clock }}</div>
      </div>
    </header>

    <!-- 桌面舞台 -->
    <main class="desktop">
      <section
        ref="windowRef"
        class="app-window"
        :class="{
          'app-window--max': maximized,
          'app-window--dragging': dragging,
        }"
        :style="{ '--win-x': `${winX}px`, '--win-y': `${winY}px` }"
        aria-label="SVG 预览窗口"
      >
        <!-- 标题栏 / 工具栏 -->
        <div
          class="app-window__bar"
          @pointerdown="onBarPointerDown"
          @pointermove="onBarPointerMove"
          @pointerup="onBarPointerUp"
          @pointercancel="onBarPointerUp"
        >
          <div class="traffic" data-no-drag>
            <button
              type="button"
              class="traffic__btn traffic__btn--red"
              title="关闭并返回主页"
              aria-label="关闭并返回主页"
              @click="closeWindow"
            />
            <button
              type="button"
              class="traffic__btn traffic__btn--yellow"
              title="清空"
              aria-label="清空"
              @click="clearAll"
            />
            <button
              type="button"
              class="traffic__btn traffic__btn--green"
              :title="maximized ? '还原大小' : '最大化'"
              :aria-label="maximized ? '还原大小' : '最大化'"
              @click="toggleMaximize"
            />
          </div>

          <div class="app-window__title">
            <span class="app-window__icon" :style="iconStyle('/svg-preview')">
              <span class="app-window__glyph" v-html="iconSvg('/svg-preview')" aria-hidden="true" />
            </span>
            <span>SVG 预览</span>
          </div>

          <div class="app-window__actions" data-no-drag>
            <label class="switch">
              <input v-model="livePreview" type="checkbox" class="switch__input" />
              <span class="switch__track"><span class="switch__thumb" /></span>
              <span class="switch__label">实时预览</span>
            </label>

            <span class="bar-divider" aria-hidden="true" />

            <button
              type="button"
              class="mac-btn mac-btn--primary"
              :disabled="!svgCode.trim()"
              @click="parseSvg"
            >
              预览
            </button>
            <button
              type="button"
              class="mac-btn"
              :disabled="!parsedSvg"
              @click="saveFile('png')"
            >
              导出 PNG
            </button>
            <button
              type="button"
              class="mac-btn"
              :disabled="!parsedSvg"
              @click="saveFile('svg')"
            >
              导出 SVG
            </button>
            <button
              type="button"
              class="mac-btn"
              :disabled="!svgCode && !parsedSvg && !error"
              @click="clearAll"
            >
              清空
            </button>
          </div>
        </div>

        <div class="app-window__body">
          <!-- 代码编辑 -->
          <section class="pane pane--code">
            <div class="pane__head">
              <span class="pane__title">SVG 代码</span>
              <span class="pane__meta">{{ lineCount }} 行</span>
            </div>
            <textarea
              v-model="svgCode"
              class="code-editor"
              placeholder="粘贴或输入以 <svg> 开头的代码…"
              spellcheck="false"
              @keydown.ctrl.enter.prevent="parseSvg"
              @keydown.meta.enter.prevent="parseSvg"
            />
          </section>

          <!-- 预览 -->
          <section class="pane pane--preview">
            <div class="pane__head">
              <span class="pane__title">预览</span>
              <span v-if="parsedSvg && !error" class="pane__status">
                <i aria-hidden="true" />就绪
              </span>
            </div>
            <div class="preview-stage">
              <div v-if="error" class="preview-error">{{ error }}</div>
              <div
                v-else-if="parsedSvg"
                class="preview-svg"
                v-html="parsedSvg"
              />
              <p v-else class="preview-empty">
                输入 SVG 后点击预览，或开启实时预览
              </p>
            </div>
          </section>
        </div>
      </section>
    </main>

    <!-- 底部 Dock -->
    <nav class="dock" aria-label="快捷功能区">
      <div class="dock__group">
        <button
          v-for="item in dockTools"
          :key="item.path"
          type="button"
          class="dock__item"
          :data-label="nameOf(item)"
          :title="item.title"
          :aria-label="nameOf(item)"
          @click="goTool(item.path)"
        >
          <span class="app__icon" :style="iconStyle(item.path)">
            <span class="app__glyph" v-html="iconSvg(item.path)" aria-hidden="true" />
          </span>
        </button>
      </div>

      <span class="dock__divider" aria-hidden="true" />

      <div class="dock__group">
        <NuxtLink
          to="/home"
          class="dock__item"
          data-label="回首页"
          title="回首页"
          aria-label="回首页"
        >
          <span class="app__icon app__icon--utility">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M3.5 11.2L12 4l8.5 7.2" />
              <path d="M5.5 9.8V19a1 1 0 0 0 1 1h3.8v-5.2h3.4V20h3.8a1 1 0 0 0 1-1V9.8" />
            </svg>
          </span>
        </NuxtLink>

        <button
          type="button"
          class="dock__item"
          :data-label="isDark ? '切换到亮色' : '切换到暗色'"
          :title="isDark ? '切换到亮色' : '切换到暗色'"
          :aria-label="isDark ? '切换到亮色主题' : '切换到暗色主题'"
          @click="toggleTheme"
        >
          <span class="app__icon app__icon--utility">
            <svg
              v-if="isDark"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4.2" />
              <path
                d="M12 2.6v2.2M12 19.2v2.2M4.4 4.4l1.6 1.6M18 18l1.6 1.6M2.6 12h2.2M19.2 12h2.2M4.4 19.6L6 18M18 6l1.6-1.6"
              />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.3 14.6A8.6 8.6 0 0 1 9.4 3.7a8.6 8.6 0 1 0 10.9 10.9z" />
            </svg>
          </span>
        </button>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  tool: true,
  title: 'svg预览',
  icon: 'image',
  group: '工具',
  layout: false,
});

import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

/* ———————— 桌面外壳（主题 / 快捷 Dock / 时钟） ———————— */
const { dockTools, nameOf, goTool } = useDockTools();
const themeStore = useThemeStore();
const { isDark } = storeToRefs(themeStore);
const { toggleTheme } = themeStore;

const iconStyle = (path: string): Record<string, string> => {
  const icon = getTabletToolIcon(path);
  return { '--icon-a': icon.from, '--icon-b': icon.to };
};

const iconSvg = (path: string) => getTabletToolIcon(path).svg;

const clock = ref('');
const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
let clockTimer = 0;

const updateClock = () => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  clock.value = `${now.getMonth() + 1}月${now.getDate()}日 ${weekdays[now.getDay()]} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

/* ———————— 窗口拖拽 / 最大化 / 关闭 ———————— */
const winX = ref(0);
const winY = ref(0);
const maximized = ref(false);
const dragging = ref(false);
const windowRef = ref<HTMLElement | null>(null);

let barDrag: {
  pointerId: number;
  startX: number;
  startY: number;
  baseLeft: number;
  baseTop: number;
  baseWinX: number;
  baseWinY: number;
  width: number;
} | null = null;

const onBarPointerDown = (event: PointerEvent) => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  if (maximized.value || window.innerWidth <= 720) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest('button, a, input, label, [data-no-drag]')) return;
  const win = windowRef.value;
  if (!win) return;
  const rect = win.getBoundingClientRect();
  barDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    baseLeft: rect.left - winX.value,
    baseTop: rect.top - winY.value,
    baseWinX: winX.value,
    baseWinY: winY.value,
    width: rect.width,
  };
  dragging.value = true;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
};

const onBarPointerMove = (event: PointerEvent) => {
  if (!barDrag || event.pointerId !== barDrag.pointerId) return;
  const dx = event.clientX - barDrag.startX;
  const dy = event.clientY - barDrag.startY;
  const minX = 8 - barDrag.baseLeft;
  const maxX = window.innerWidth - barDrag.width - 8 - barDrag.baseLeft;
  const minY = 40 - barDrag.baseTop;
  const maxY = window.innerHeight - 84 - barDrag.baseTop;
  const clamp = (value: number, min: number, max: number) =>
    Math.min(Math.max(value, Math.min(min, max)), Math.max(min, max));
  winX.value = clamp(barDrag.baseWinX + dx, minX, maxX);
  winY.value = clamp(barDrag.baseWinY + dy, minY, maxY);
};

const onBarPointerUp = (event: PointerEvent) => {
  if (!barDrag || event.pointerId !== barDrag.pointerId) return;
  const bar = event.currentTarget as HTMLElement;
  if (bar.hasPointerCapture(event.pointerId)) {
    bar.releasePointerCapture(event.pointerId);
  }
  barDrag = null;
  dragging.value = false;
};

const toggleMaximize = () => {
  maximized.value = !maximized.value;
  if (maximized.value) {
    winX.value = 0;
    winY.value = 0;
  }
};

const closeWindow = () => {
  navigateTo('/home');
};

const onResize = () => {
  winX.value = 0;
  winY.value = 0;
};

/* ———————— SVG 解析 / 预览 / 导出（逻辑保持不变） ———————— */
const svgCode = ref(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" stroke-width="8"/>
  <path d="M40 62 L54 76 L82 44" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`);
const parsedSvg = ref('');
const error = ref('');
const livePreview = ref(true);
let previewTimer: ReturnType<typeof setTimeout> | null = null;

const lineCount = computed(() => {
  if (!svgCode.value) return 0;
  return svgCode.value.split('\n').length;
});

function hasCssSize(value: string | null) {
  if (!value) return false;
  const v = value.trim();
  if (!v || v === 'auto' || v === 'none') return false;
  // 纯数字或带单位都算有尺寸；百分比单独有时也可用
  return /[\d.]/.test(v);
}

/** 根 svg 缺少宽高时补 width="100px"，便于预览与导出 */
function ensureSvgSize(svgMarkup: string) {
  if (!import.meta.client) return svgMarkup;

  try {
    const doc = new DOMParser().parseFromString(svgMarkup, 'image/svg+xml');
    const svg = doc.querySelector('svg');
    if (!svg) return svgMarkup;

    const parseError = doc.querySelector('parsererror');
    if (parseError) return svgMarkup;

    const hasWidth = hasCssSize(svg.getAttribute('width'));
    const hasHeight = hasCssSize(svg.getAttribute('height'));

    if (!hasWidth && !hasHeight) {
      svg.setAttribute('width', '100px');
      // 有 viewBox 时只设宽度即可按比例缩放；没有则给个正方形高度
      if (!svg.getAttribute('viewBox')?.trim()) {
        svg.setAttribute('height', '100px');
      }
    }

    return new XMLSerializer().serializeToString(svg);
  } catch {
    return svgMarkup;
  }
}

function parseSvg() {
  error.value = '';
  try {
    const raw = svgCode.value.trim();
    if (!raw) {
      throw new Error('请输入 SVG 代码');
    }

    if (!/^\s*<svg[\s>]/i.test(raw)) {
      throw new Error('必须以 <svg> 标签开头');
    }
    if (!/<\/svg>\s*$/i.test(raw)) {
      throw new Error('必须以 </svg> 标签结尾');
    }

    const sanitized = raw
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\son\w+\s*=\s*(["'])[\s\S]*?\1/gi, '')
      .replace(/\son\w+\s*=\s*[^\s>]+/gi, '')
      .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, (m) => m.replace(/</g, '&lt;'));

    parsedSvg.value = ensureSvgSize(sanitized);
  } catch (err: any) {
    error.value = '解析失败：' + (err?.message || String(err));
    parsedSvg.value = '';
  }
}

function scheduleLivePreview() {
  if (!livePreview.value) return;
  if (previewTimer) clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    if (!svgCode.value.trim()) {
      parsedSvg.value = '';
      error.value = '';
      return;
    }
    parseSvg();
  }, 280);
}

watch(svgCode, scheduleLivePreview);

watch(livePreview, (on) => {
  if (on) scheduleLivePreview();
});

onMounted(() => {
  parseSvg();
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);
});

onBeforeUnmount(() => {
  if (previewTimer) clearTimeout(previewTimer);
  window.clearInterval(clockTimer);
  window.removeEventListener('resize', onResize);
});

async function saveFile(format: 'png' | 'svg') {
  if (!parsedSvg.value) {
    ElMessage.warning('请先预览有效的 SVG');
    return;
  }
  try {
    if (format === 'png') {
      await saveAsImage();
      ElMessage.success('已导出 PNG');
    } else {
      await saveAsSVG();
      ElMessage.success('已导出 SVG');
    }
  } catch (err: any) {
    error.value = '保存失败: ' + (err?.message || String(err));
    ElMessage.error('保存失败');
  }
}

async function saveAsSVG() {
  const blob = new Blob([parsedSvg.value], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `svg_export_${Date.now()}.svg`;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function saveAsImage() {
  const svgElement = document.createElement('div');
  svgElement.innerHTML = parsedSvg.value;
  const svgNode = svgElement.querySelector('svg');

  if (!svgNode) {
    throw new Error('未找到有效的 SVG 元素');
  }

  if (!svgNode.getAttribute('xmlns')) {
    svgNode.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }

  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svgNode);
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const viewBox = svgNode.getAttribute('viewBox');
    const parts = viewBox ? viewBox.trim().split(/[\s,]+/) : [];
    const vw = parts[2];
    const vh = parts[3];
    const width =
      parseInt(String(svgNode.getAttribute('width') || ''), 10) ||
      parseInt(String(vw || ''), 10) ||
      800;
    const height =
      parseInt(String(svgNode.getAttribute('height') || ''), 10) ||
      parseInt(String(vh || ''), 10) ||
      600;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法创建画布');

    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve();
      };
      img.onerror = () => reject(new Error('SVG 内容无效或包含不安全元素'));
      img.src = url;
    });

    const link = document.createElement('a');
    link.download = `svg_export_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}

function clearAll() {
  svgCode.value = '';
  parsedSvg.value = '';
  error.value = '';
}
</script>

<style scoped>
/* ———————————— 主题变量 ———————————— */
.mac-home {
  --mac-text: #ffffff;
  --mac-text-dim: rgba(255, 255, 255, 0.62);
  --mac-hairline: rgba(255, 255, 255, 0.1);
  --mac-border: rgba(255, 255, 255, 0.16);
  --mac-glass: rgba(28, 28, 34, 0.6);
  --mac-window: rgba(30, 30, 38, 0.78);
  --mac-hover: rgba(255, 255, 255, 0.08);
  --mac-hover-strong: rgba(255, 255, 255, 0.14);
  --mac-accent: #0a84ff;
  --mac-dock: rgba(255, 255, 255, 0.15);
  --mac-shadow: rgba(0, 0, 0, 0.55);
  --mac-tile-shadow:
    0 10px 18px -8px rgba(0, 0, 0, 0.55),
    0 2px 6px -1px rgba(0, 0, 0, 0.25);
  --mac-tip: rgba(24, 24, 30, 0.88);
  --mac-focus: rgba(255, 255, 255, 0.88);
  --mac-editor-bg: rgba(0, 0, 0, 0.26);
  --mac-checker: rgba(255, 255, 255, 0.07);
  --mac-danger: #ff6961;
  --mac-font: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  --mac-mono: 'SF Mono', ui-monospace, Menlo, Consolas, 'Liberation Mono',
    monospace;

  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  isolation: isolate;
  color: var(--mac-text);
  font-family: var(--mac-font);
  -webkit-font-smoothing: antialiased;
  user-select: none;
}

:global(html[data-theme='light'] .mac-home) {
  --mac-text: #1d1d1f;
  --mac-text-dim: rgba(29, 29, 31, 0.58);
  --mac-hairline: rgba(0, 0, 0, 0.09);
  --mac-border: rgba(0, 0, 0, 0.1);
  --mac-glass: rgba(250, 250, 252, 0.62);
  --mac-window: rgba(250, 250, 252, 0.86);
  --mac-hover: rgba(0, 0, 0, 0.055);
  --mac-hover-strong: rgba(0, 0, 0, 0.09);
  --mac-accent: #007aff;
  --mac-dock: rgba(255, 255, 255, 0.46);
  --mac-shadow: rgba(15, 23, 42, 0.22);
  --mac-tile-shadow:
    0 10px 18px -10px rgba(15, 23, 42, 0.38),
    0 2px 6px -1px rgba(15, 23, 42, 0.14);
  --mac-tip: rgba(255, 255, 255, 0.95);
  --mac-focus: #007aff;
  --mac-editor-bg: rgba(0, 0, 0, 0.035);
  --mac-checker: rgba(0, 0, 0, 0.07);
  --mac-danger: #d70015;
}

/* ———————————— 壁纸 ———————————— */
.wallpaper {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(70% 90% at 12% 18%, #1d4ed8 0%, transparent 60%),
    radial-gradient(60% 80% at 88% 10%, #9333ea 0%, transparent 60%),
    radial-gradient(75% 80% at 78% 92%, #db2777 0%, transparent 62%),
    radial-gradient(70% 80% at 18% 95%, #0891b2 0%, transparent 62%),
    linear-gradient(150deg, #0a1024 0%, #14102e 50%, #0a1226 100%);
}

.wallpaper::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.06),
    transparent 26%,
    transparent 76%,
    rgba(0, 0, 0, 0.24)
  );
}

:global(html[data-theme='light'] .mac-home .wallpaper) {
  background:
    radial-gradient(70% 90% at 12% 18%, #bfdbfe 0%, transparent 60%),
    radial-gradient(60% 80% at 88% 10%, #e9d5ff 0%, transparent 60%),
    radial-gradient(75% 80% at 78% 92%, #fbcfe8 0%, transparent 62%),
    radial-gradient(70% 80% at 18% 95%, #a5f3fc 0%, transparent 62%),
    linear-gradient(150deg, #eef4ff 0%, #f5f0ff 50%, #eef8ff 100%);
}

:global(html[data-theme='light'] .mac-home .wallpaper::after) {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.3),
    transparent 30%,
    transparent 74%,
    rgba(255, 255, 255, 0.36)
  );
}

/* ———————————— 顶部菜单栏 ———————————— */
.menubar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 34px;
  padding: 0 14px;
  border-bottom: 1px solid var(--mac-hairline);
  background: var(--mac-glass);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  color: var(--mac-text);
  font-size: 13px;
  font-weight: 500;
  z-index: 30;
}

.menubar__left,
.menubar__right {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.menubar__brand {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  transition: background 0.15s ease;
}

.menubar__brand:hover {
  background: var(--mac-hover);
}

.menubar__brand img {
  display: block;
  width: 16px;
  height: 16px;
}

.menubar__app {
  font-weight: 700;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.menubar__menus {
  display: flex;
  align-items: center;
  gap: 16px;
  color: color-mix(in oklab, var(--mac-text) 84%, transparent);
  white-space: nowrap;
}

.menubar__right {
  flex: none;
  gap: 12px;
}

.menubar__link {
  padding: 3px 9px;
  border-radius: 6px;
  color: var(--mac-text);
  font-size: 12.5px;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.15s ease;
}

.menubar__link:hover {
  background: var(--mac-hover);
}

.menubar__link:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: 1px;
}

.menubar__icons {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.menubar__icons svg {
  display: block;
}

.menubar__time {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* ———————————— 桌面舞台 ———————————— */
.desktop {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 20px 24px 100px;
}

/* ———————————— 应用窗口 ———————————— */
.app-window {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(1180px, 100%);
  height: min(700px, 100%);
  overflow: hidden;
  border: 1px solid var(--mac-border);
  border-radius: 14px;
  background: var(--mac-window);
  -webkit-backdrop-filter: blur(42px) saturate(180%);
  backdrop-filter: blur(42px) saturate(180%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 44px 90px -34px var(--mac-shadow),
    0 16px 36px -18px var(--mac-shadow);
  transform: translate(var(--win-x, 0px), var(--win-y, 0px));
  transition:
    transform 0.28s cubic-bezier(0.22, 0.9, 0.3, 1),
    border-radius 0.25s ease;
}

.app-window--dragging {
  transition: none;
}

.app-window--max {
  position: absolute;
  inset: 12px 14px 94px;
  width: auto;
  height: auto;
  max-width: none;
  max-height: none;
  transform: none;
}

/* 标题栏 / 工具栏 */
.app-window__bar {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  min-height: 52px;
  padding: 9px 16px;
  border-bottom: 1px solid var(--mac-hairline);
  cursor: default;
}

.traffic {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
}

.traffic__btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  cursor: default;
  -webkit-tap-highlight-color: transparent;
}

.traffic__btn::after {
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  color: rgba(0, 0, 0, 0.55);
  opacity: 0;
  transition: opacity 0.12s ease;
}

.traffic:hover .traffic__btn::after,
.traffic__btn:focus-visible::after {
  opacity: 1;
}

.traffic__btn--red {
  background: #ff5f57;
  box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.16);
}

.traffic__btn--red::after {
  content: '×';
}

.traffic__btn--yellow {
  background: #febc2e;
  box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.16);
}

.traffic__btn--yellow::after {
  content: '−';
}

.traffic__btn--green {
  background: #28c840;
  box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.16);
}

.traffic__btn--green::after {
  content: '+';
}

.traffic__btn:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: 2px;
}

.app-window__title {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.app-window__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: linear-gradient(160deg, var(--icon-a), var(--icon-b));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.38),
    0 2px 5px -1px rgba(0, 0, 0, 0.28);
  color: #fff;
}

.app-window__glyph {
  display: flex;
  width: 64%;
  height: 64%;
}

.app-window__glyph :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

.app-window__actions {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
}

.bar-divider {
  width: 1px;
  height: 18px;
  background: var(--mac-hairline);
}

/* macOS 风格开关 */
.switch {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--mac-text-dim);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}

.switch__input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.switch__track {
  position: relative;
  display: inline-block;
  width: 32px;
  height: 19px;
  border: 1px solid var(--mac-border);
  border-radius: 999px;
  background: var(--mac-hover-strong);
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.switch__thumb {
  position: absolute;
  top: 1.5px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s cubic-bezier(0.22, 0.9, 0.3, 1.2);
}

.switch__input:checked + .switch__track {
  border-color: transparent;
  background: var(--mac-accent);
}

.switch__input:checked + .switch__track .switch__thumb {
  transform: translateX(13px);
}

.switch__input:focus-visible + .switch__track {
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 30%, transparent);
}

/* 按钮 */
.mac-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--mac-border);
  border-radius: 7px;
  background: var(--mac-hover);
  color: var(--mac-text);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    transform 0.1s ease,
    opacity 0.15s ease;
}

.mac-btn:hover:not(:disabled) {
  background: var(--mac-hover-strong);
}

.mac-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.mac-btn:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: 1px;
}

.mac-btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.mac-btn--primary {
  border-color: transparent;
  background: var(--mac-accent);
  color: #fff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24);
}

.mac-btn--primary:hover:not(:disabled) {
  background: var(--mac-accent);
  filter: brightness(1.08);
}

/* 窗口主体：左右分栏 */
.app-window__body {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  min-height: 0;
}

.pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 16px 18px 18px;
}

.pane--code {
  border-right: 1px solid var(--mac-hairline);
}

.pane__head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.pane__title {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--mac-text-dim);
}

.pane__meta {
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11px;
}

.pane__status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: color-mix(in oklab, #34c759 78%, var(--mac-text));
  font-size: 11.5px;
  font-weight: 600;
}

.pane__status i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34c759;
  box-shadow: 0 0 0 2px color-mix(in oklab, #34c759 25%, transparent);
}

.code-editor {
  flex: 1;
  width: 100%;
  min-height: 0;
  padding: 14px 16px;
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  outline: none;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
  font-family: var(--mac-mono);
  font-size: 13px;
  line-height: 1.65;
  tab-size: 2;
  resize: none;
  user-select: text;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.code-editor::-webkit-scrollbar {
  width: 9px;
  height: 9px;
}

.code-editor::-webkit-scrollbar-track {
  background: transparent;
}

.code-editor::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-text) 24%, transparent);
  background-clip: padding-box;
}

.code-editor::-webkit-scrollbar-thumb:hover {
  background: color-mix(in oklab, var(--mac-text) 38%, transparent);
  background-clip: padding-box;
}

.code-editor::placeholder {
  color: var(--mac-text-dim);
  opacity: 1;
}

.code-editor:focus {
  border-color: color-mix(in oklab, var(--mac-accent) 70%, transparent);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

/* 预览舞台 */
.preview-stage {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 18px;
  overflow: auto;
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  background-color: var(--mac-hover);
  background-image:
    linear-gradient(45deg, var(--mac-checker) 25%, transparent 25%),
    linear-gradient(-45deg, var(--mac-checker) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, var(--mac-checker) 75%),
    linear-gradient(-45deg, transparent 75%, var(--mac-checker) 75%);
  background-size: 16px 16px;
  background-position:
    0 0,
    0 8px,
    8px -8px,
    -8px 0;
}

.preview-svg {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}

.preview-svg :deep(svg) {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  color: var(--mac-text);
}

.preview-error {
  max-width: 340px;
  padding: 12px 16px;
  border: 1px solid color-mix(in oklab, var(--mac-danger) 45%, transparent);
  border-radius: 10px;
  background: color-mix(in oklab, var(--mac-danger) 14%, transparent);
  color: var(--mac-danger);
  font-size: 13px;
  line-height: 1.5;
  text-align: center;
}

.preview-empty {
  margin: 0;
  padding: 0 16px;
  color: var(--mac-text-dim);
  font-size: 12.5px;
  text-align: center;
}

/* ———————————— 底部 Dock ———————————— */
.dock {
  position: absolute;
  bottom: 12px;
  left: 50%;
  z-index: 40;
  display: flex;
  align-items: flex-end;
  gap: 10px;
  max-width: calc(100vw - 20px);
  padding: 10px 12px 9px;
  border: 1px solid var(--mac-border);
  border-radius: 22px;
  background: var(--mac-dock);
  -webkit-backdrop-filter: blur(30px) saturate(180%);
  backdrop-filter: blur(30px) saturate(180%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.34),
    0 24px 50px -22px var(--mac-shadow),
    0 6px 16px -8px var(--mac-shadow);
  transform: translateX(-50%);
}

.dock__group {
  display: flex;
  align-items: flex-end;
  gap: clamp(10px, 1.2vw, 14px);
}

.dock__divider {
  align-self: stretch;
  width: 1px;
  margin: 4px 0;
  background: var(--mac-border);
}

.dock__item {
  position: relative;
  display: block;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font-family: inherit;
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.dock__item .app__icon {
  --icon-size: clamp(44px, 4.6vw, 56px);

  transform-origin: bottom center;
  transition:
    transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.25),
    filter 0.2s ease;
}

.dock__item:hover .app__icon {
  transform: translateY(-8px) scale(1.22);
  filter: brightness(1.05);
}

.dock__item:has(+ .dock__item:hover) .app__icon,
.dock__item:hover + .dock__item .app__icon {
  transform: translateY(-4px) scale(1.1);
}

.dock__item:has(+ .dock__item + .dock__item:hover) .app__icon,
.dock__item:hover + .dock__item + .dock__item .app__icon {
  transform: translateY(-1.5px) scale(1.05);
}

.dock__item:active .app__icon {
  transform: translateY(-4px) scale(1.12);
  transition-duration: 0.1s;
}

.dock__item:focus-visible {
  outline: none;
}

.dock__item:focus-visible .app__icon {
  box-shadow:
    0 0 0 3px var(--mac-focus),
    var(--mac-tile-shadow);
}

.dock__item::after {
  content: attr(data-label);
  position: absolute;
  bottom: calc(100% + 36px);
  left: 50%;
  z-index: 6;
  padding: 5px 9px;
  border: 1px solid var(--mac-border);
  border-radius: 8px;
  background: var(--mac-tip);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  backdrop-filter: blur(20px) saturate(160%);
  color: var(--mac-text);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 4px);
  transition:
    opacity 0.16s ease,
    transform 0.16s ease;
}

.dock__item:hover::after,
.dock__item:focus-visible::after {
  opacity: 1;
  transform: translate(-50%, 0);
}

.app__icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--icon-size, 56px);
  height: var(--icon-size, 56px);
  overflow: hidden;
  border-radius: 23%;
  background: linear-gradient(160deg, var(--icon-a), var(--icon-b));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.36),
    inset 0 -1px 0 rgba(0, 0, 0, 0.12),
    0 0 0 1px rgba(255, 255, 255, 0.14),
    var(--mac-tile-shadow);
}

.app__icon::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.3),
    rgba(255, 255, 255, 0) 46%
  );
  pointer-events: none;
}

.app__glyph {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58%;
  height: 58%;
  color: #fff;
  filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.22));
}

.app__glyph :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.app__icon--utility {
  background: var(--mac-hover-strong);
  color: var(--mac-text);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.34),
    0 0 0 1px var(--mac-border),
    var(--mac-tile-shadow);
}

.app__icon--utility svg {
  position: relative;
  z-index: 1;
  width: 44%;
  height: 44%;
}

/* ———————————— 响应式 ———————————— */
@media (max-width: 960px) {
  .menubar__menus {
    display: none;
  }
}

@media (max-width: 820px) {
  .desktop {
    padding: 12px 12px 92px;
  }

  .app-window {
    border-radius: 12px;
  }

  .app-window--max {
    inset: 8px 8px 88px;
  }

  .app-window__bar {
    min-height: 46px;
    padding: 8px 12px;
    gap: 8px 10px;
  }

  .pane {
    padding: 12px 12px 14px;
  }
}

@media (max-width: 720px) {
  .app-window__body {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
  }

  .pane--code {
    border-right: 0;
    border-bottom: 1px solid var(--mac-hairline);
  }

  .app-window__actions {
    flex: 1 1 100%;
    justify-content: flex-end;
  }

  .bar-divider {
    display: none;
  }
}

@media (max-width: 560px) {
  .menubar {
    padding: 0 10px;
    font-size: 12px;
  }

  .menubar__right {
    gap: 8px;
  }

  .menubar__icons {
    display: none;
  }

  .switch__label {
    display: none;
  }

  .mac-btn {
    height: 26px;
    padding: 0 9px;
    font-size: 12px;
  }

  .dock {
    gap: 7px;
    padding: 8px 9px 7px;
    border-radius: 18px;
  }

  .dock__group {
    gap: 8px;
  }

  .dock__item .app__icon {
    --icon-size: clamp(40px, 10.8vw, 48px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-window,
  .dock__item .app__icon,
  .dock__item::after,
  .switch__track,
  .switch__thumb {
    transition: none;
  }
}
</style>
