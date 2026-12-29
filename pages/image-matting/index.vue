<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">在线抠图</span>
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
        aria-label="在线抠图窗口"
      >
        <!-- 标题栏 -->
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
              title="重选图片"
              aria-label="重选图片"
              @click="resetAll"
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
            <span class="app-window__icon" :style="iconStyle('/image-matting')">
              <span class="app-window__glyph" v-html="iconSvg('/image-matting')" aria-hidden="true" />
            </span>
            <span>在线抠图</span>
          </div>

          <div class="app-window__meta" data-no-drag>
            <span>AI 去背景 · 橡皮擦 / 背景擦 / 魔术擦 · 导出透明 PNG</span>
          </div>
        </div>

        <!-- 窗口主体 -->
        <div class="matting-content">
          <div class="page-head">
            <h1 class="page-title">在线抠图</h1>
            <p class="page-subtitle">AI 去背景 · 橡皮擦 / 背景擦 / 魔术擦 · 导出透明 PNG</p>
          </div>

          <!-- 空状态 -->
          <div v-if="!hasImage" class="empty-wrap">
            <div
              class="dropzone"
              :class="{ 'dropzone--active': isDragging }"
              @click="triggerFileInput"
              @dragenter.prevent="isDragging = true"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="onDrop"
            >
              <span class="dropzone__icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
                </svg>
              </span>
              <p class="dropzone__title">
                {{ isDragging ? '松开即可添加图片' : '点击、拖拽或 Ctrl+V 粘贴图片' }}
              </p>
              <p class="dropzone__hint">PNG / JPG / WebP · 建议小于 8MB</p>
            </div>
          </div>

          <!-- 编辑区 -->
          <div v-else class="matting-body">
            <section class="canvas-panel">
              <div class="panel-head">
                <span class="panel-head__title">画布</span>
                <span class="panel-head__meta">
                  {{ canvasWidth }}×{{ canvasHeight }}
                  <template v-if="outputFileSize"> · 输出 {{ formatBytes(outputFileSize) }}</template>
                  <template v-else-if="sourceFileSize"> · {{ formatBytes(sourceFileSize) }}</template>
                </span>
              </div>
              <div
                class="checker canvas-stage"
                v-loading="processing"
                :element-loading-text="loadingText"
              >
                <canvas
                  ref="viewCanvas"
                  class="view-canvas touch-none"
                  :class="tool === 'magic-eraser' ? 'cursor-pointer' : 'cursor-crosshair'"
                  @pointerdown="onPointerDown"
                  @pointermove="onPointerMove"
                  @pointerup="onPointerUp"
                  @pointerleave="onPointerUp"
                  @pointercancel="onPointerUp"
                />
              </div>
            </section>

            <aside class="matting-side">
              <section class="card">
                <p class="card__title">处理</p>
                <button
                  type="button"
                  class="mac-btn mac-btn--primary mac-btn--block"
                  :disabled="processing"
                  @click="runAiMatting"
                >
                  <span v-if="processing && stage === 'ai'" class="btn-spinner" aria-hidden="true" />
                  {{ processing && stage === 'ai' ? 'AI 抠图中…' : 'AI 一键抠图' }}
                </button>
                <p class="card__note">
                  首次使用会下载模型（约几十 MB），之后可离线使用。复杂边缘可用画笔精修。
                </p>
              </section>

              <section class="card">
                <p class="card__title">精修工具</p>
                <div class="tool-list">
                  <button
                    v-for="item in toolOptions"
                    :key="item.id"
                    type="button"
                    class="tool-btn"
                    :class="{ 'tool-btn--active': tool === item.id }"
                    :disabled="!hasImage || processing"
                    @click="tool = item.id"
                  >
                    <span class="tool-icon" v-html="item.icon" />
                    <span class="tool-btn__text">
                      <span class="tool-btn__label">{{ item.label }}</span>
                      <span class="tool-btn__hint">{{ item.hint }}</span>
                    </span>
                  </button>
                </div>

                <template v-if="tool !== 'magic-eraser'">
                  <label class="slider-label">
                    <span>笔刷大小</span>
                    <span class="slider-value">{{ brushSize }}px</span>
                  </label>
                  <input
                    v-model.number="brushSize"
                    type="range"
                    min="4"
                    max="120"
                    step="2"
                    class="slider"
                    :disabled="!hasImage || processing"
                  />
                </template>

                <template v-if="tool === 'bg-eraser' || tool === 'magic-eraser'">
                  <label class="slider-label">
                    <span>容差</span>
                    <span class="slider-value">{{ tolerance }}</span>
                  </label>
                  <input
                    v-model.number="tolerance"
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    class="slider"
                    :disabled="!hasImage || processing"
                  />
                </template>

                <p class="card__note">Ctrl+Z 撤回 · Ctrl+Shift+Z / Ctrl+Y 重做</p>
                <button
                  type="button"
                  class="mac-btn mac-btn--block mac-btn--sm"
                  :disabled="!canUndo || processing"
                  @click="undo"
                >
                  撤回上一步
                </button>
              </section>

              <section class="card">
                <p class="card__title">导出</p>
                <div class="info-box">
                  <div class="info-row">
                    <span>尺寸</span>
                    <span>{{ canvasWidth }}×{{ canvasHeight }} px</span>
                  </div>
                  <div class="info-row">
                    <span>PNG 大小</span>
                    <span>{{ outputFileSize ? formatBytes(outputFileSize) : '计算中…' }}</span>
                  </div>
                  <div v-if="sourceFileSize" class="info-row info-row--divider">
                    <span>原图</span>
                    <span>{{ formatBytes(sourceFileSize) }}</span>
                  </div>
                </div>
                <div class="side-actions">
                  <button
                    type="button"
                    class="mac-btn mac-btn--primary mac-btn--block"
                    :disabled="!hasImage || processing"
                    @click="exportPng"
                  >
                    下载透明 PNG
                  </button>
                  <button
                    type="button"
                    class="mac-btn mac-btn--block"
                    :disabled="!hasImage || processing"
                    @click="previewPng"
                  >
                    预览输出
                  </button>
                  <button
                    type="button"
                    class="mac-btn mac-btn--block"
                    :disabled="processing"
                    @click="resetAll"
                  >
                    重选图片
                  </button>
                </div>
              </section>
            </aside>
          </div>

          <input
            ref="fileInput"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp"
            class="hidden-input"
            @change="onFileChange"
          />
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
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  tool: true,
  title: '在线抠图',
  icon: 'design-ideas',
  group: '媒体类',
  layout: false,
  ssr: false,
});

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
  if (target?.closest('button, a, input, label, textarea, select, [data-no-drag]')) return;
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

const fileInput = ref<HTMLInputElement | null>(null);
const viewCanvas = ref<HTMLCanvasElement | null>(null);

const isDragging = ref(false);
const hasImage = ref(false);
const hasResult = ref(false);
const processing = ref(false);
const stage = ref<'idle' | 'ai' | 'brush'>('idle');
const loadingText = ref('');
const sourceFileSize = ref(0);
const outputFileSize = ref(0);
const canvasWidth = ref(0);
const canvasHeight = ref(0);

type ToolId = 'eraser' | 'bg-eraser' | 'magic-eraser' | 'restore';

const tool = ref<ToolId>('eraser');
const brushSize = ref(24);
const tolerance = ref(32);
const canUndo = ref(false);
const canRedo = ref(false);

const toolOptions: { id: ToolId; label: string; hint: string; icon: string }[] = [
  {
    id: 'eraser',
    label: '橡皮擦',
    hint: '涂抹处直接变透明',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 4.5l3 3-9.75 9.75H6.75v-3L16.5 4.5z"/><path stroke-linecap="round" d="M5 19.5h14"/></svg>`,
  },
  {
    id: 'bg-eraser',
    label: '背景橡皮擦',
    hint: '按笔心颜色擦相近色',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 4.5l3 3-9.75 9.75H6.75v-3L16.5 4.5z"/><path stroke-linecap="round" d="M5 19.5h14"/><rect x="3.2" y="3.2" width="5.2" height="5.2" rx="0.6" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1"/><path d="M4 5.2h3.6M5.8 3.8v3.6" stroke-width="0.9" opacity="0.7"/></svg>`,
  },
  {
    id: 'magic-eraser',
    label: '魔术橡皮擦',
    hint: '单击清除连续相近色',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 4.5l3 3-9.75 9.75H6.75v-3L16.5 4.5z"/><path stroke-linecap="round" d="M5 19.5h14"/><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 5.2l.7 1.5 1.6.3-1.2 1.1.4 1.6-1.5-.8-1.5.8.4-1.6-1.2-1.1 1.6-.3.7-1.5z" fill="currentColor" stroke="none"/></svg>`,
  },
  {
    id: 'restore',
    label: '恢复前景',
    hint: '从原图补回被擦区域',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path stroke-linecap="round" stroke-linejoin="round" d="M9 15l-3-3m0 0l3-3m-3 3h9a4 4 0 010 8h-1"/></svg>`,
  },
];

let sourceImage: HTMLImageElement | null = null;
let sourceObjectUrl = '';
/** 当前可编辑结果（含透明） */
let workCanvas: HTMLCanvasElement | null = null;
/** 原图像素，用于恢复 */
let originCanvas: HTMLCanvasElement | null = null;
let drawing = false;
let lastX = 0;
let lastY = 0;

const MAX_HISTORY = 20;
let undoStack: ImageData[] = [];
let redoStack: ImageData[] = [];
let outputMetaTimer: ReturnType<typeof setTimeout> | null = null;
let outputMetaSeq = 0;

onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);
  window.addEventListener('paste', onPaste);
  window.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  window.clearInterval(clockTimer);
  window.removeEventListener('resize', onResize);
  window.removeEventListener('paste', onPaste);
  window.removeEventListener('keydown', onKeyDown);
  revokeSource();
  clearHistory();
  if (outputMetaTimer) clearTimeout(outputMetaTimer);
});

watch(viewCanvas, el => {
  if (el && workCanvas) {
    syncViewCanvas();
    paintView();
  }
});

function updateHistoryFlags() {
  canUndo.value = undoStack.length > 0;
  canRedo.value = redoStack.length > 0;
}

function clearHistory() {
  undoStack = [];
  redoStack = [];
  updateHistoryFlags();
}

function cloneWorkImageData(): ImageData | null {
  if (!workCanvas) return null;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true })!;
  return ctx.getImageData(0, 0, workCanvas.width, workCanvas.height);
}

/** 在修改画布前调用：保存当前状态以便撤回 */
function pushHistory() {
  const snap = cloneWorkImageData();
  if (!snap) return;
  undoStack.push(snap);
  if (undoStack.length > MAX_HISTORY) undoStack.shift();
  redoStack = [];
  updateHistoryFlags();
}

function restoreImageData(data: ImageData) {
  if (!workCanvas) return;
  workCanvas.getContext('2d')!.putImageData(data, 0, 0);
  paintView();
}

function undo() {
  if (!workCanvas || undoStack.length === 0 || processing.value) return;
  const current = cloneWorkImageData();
  if (current) redoStack.push(current);
  const prev = undoStack.pop()!;
  restoreImageData(prev);
  updateHistoryFlags();
}

function redo() {
  if (!workCanvas || redoStack.length === 0 || processing.value) return;
  const current = cloneWorkImageData();
  if (current) {
    undoStack.push(current);
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
  }
  const next = redoStack.pop()!;
  restoreImageData(next);
  updateHistoryFlags();
}

function onKeyDown(e: KeyboardEvent) {
  if (!hasImage.value || processing.value) return;
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (!(e.ctrlKey || e.metaKey)) return;

  const key = e.key.toLowerCase();
  if (key === 'z' && !e.shiftKey) {
    e.preventDefault();
    undo();
  } else if ((key === 'z' && e.shiftKey) || key === 'y') {
    e.preventDefault();
    redo();
  }
}

function formatBytes(bytes: number) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** i;
  return `${value < 10 && i > 0 ? value.toFixed(1) : Math.round(value)} ${units[i]}`;
}

function triggerFileInput() {
  fileInput.value?.click();
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (file) loadFile(file);
}

function onDrop(e: DragEvent) {
  isDragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) loadFile(file);
}

function onPaste(e: ClipboardEvent) {
  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      e.preventDefault();
      const file = item.getAsFile();
      if (file) {
        loadFile(file);
        ElMessage.success('已从剪贴板获取图片');
      }
      return;
    }
  }
}

function revokeSource() {
  if (sourceObjectUrl) {
    URL.revokeObjectURL(sourceObjectUrl);
    sourceObjectUrl = '';
  }
}

async function loadFile(file: File) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件');
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    ElMessage.warning('图片过大，建议小于 12MB');
    return;
  }

  revokeSource();
  sourceObjectUrl = URL.createObjectURL(file);
  sourceFileSize.value = file.size;
  outputFileSize.value = 0;
  hasResult.value = false;
  tool.value = 'eraser';
  clearHistory();

  try {
    const img = await loadImage(sourceObjectUrl);
    sourceImage = img;
    canvasWidth.value = img.naturalWidth;
    canvasHeight.value = img.naturalHeight;
    initWorkCanvases(img);

    // 先挂载画布 DOM，再同步尺寸并绘制（避免 nextTick 早于渲染导致空白）
    hasImage.value = true;
    await nextTick();
    syncViewCanvas();
    paintView();
  } catch {
    ElMessage.error('图片加载失败');
  }
}

function initWorkCanvases(img: HTMLImageElement) {
  originCanvas = document.createElement('canvas');
  originCanvas.width = img.naturalWidth;
  originCanvas.height = img.naturalHeight;
  const octx = originCanvas.getContext('2d')!;
  octx.drawImage(img, 0, 0);

  workCanvas = document.createElement('canvas');
  workCanvas.width = img.naturalWidth;
  workCanvas.height = img.naturalHeight;
  const wctx = workCanvas.getContext('2d')!;
  wctx.clearRect(0, 0, workCanvas.width, workCanvas.height);
  wctx.drawImage(img, 0, 0);
}

function syncViewCanvas() {
  const vc = viewCanvas.value;
  if (!vc || !workCanvas) return;
  if (vc.width !== workCanvas.width || vc.height !== workCanvas.height) {
    vc.width = workCanvas.width;
    vc.height = workCanvas.height;
  }
}

function paintView() {
  const vc = viewCanvas.value;
  if (!vc || !workCanvas) return;
  syncViewCanvas();
  const ctx = vc.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, vc.width, vc.height);
  ctx.drawImage(workCanvas, 0, 0);
  scheduleOutputMeta();
}

/** 防抖估算当前透明 PNG 体积 */
function scheduleOutputMeta() {
  if (outputMetaTimer) clearTimeout(outputMetaTimer);
  outputMetaTimer = setTimeout(() => {
    void refreshOutputMeta();
  }, 280);
}

function workCanvasToPngBlob(): Promise<Blob | null> {
  return new Promise(resolve => {
    if (!workCanvas) {
      resolve(null);
      return;
    }
    workCanvas.toBlob(blob => resolve(blob), 'image/png');
  });
}

async function refreshOutputMeta() {
  if (!workCanvas) {
    outputFileSize.value = 0;
    return;
  }
  const seq = ++outputMetaSeq;
  const blob = await workCanvasToPngBlob();
  if (seq !== outputMetaSeq) return;
  outputFileSize.value = blob?.size ?? 0;
}

async function runAiMatting() {
  if (!sourceImage || processing.value) return;
  processing.value = true;
  stage.value = 'ai';
  loadingText.value = '正在准备模型 / 抠图，请稍候…';

  try {
    const { removeImageBackground } = await import(
      '~/utils/remove-background.client'
    );
    loadingText.value = 'AI 正在识别主体…';
    // 库不接受 HTMLImageElement，需 Blob；优先用原图 objectURL 对应文件流
    const inputBlob = await (async () => {
      if (!sourceObjectUrl) return sourceImage!;
      const res = await fetch(sourceObjectUrl);
      return res.blob();
    })();
    const blob = await removeImageBackground(inputBlob, {
      device: 'cpu',
      progress: (_key: string, current: number, total: number) => {
        if (!total) return;
        const pct = Math.round((current / total) * 100);
        loadingText.value = `处理中 ${pct}%`;
      },
    });

    const resultUrl = URL.createObjectURL(blob);
    const resultImg = await loadImage(resultUrl);
    URL.revokeObjectURL(resultUrl);

    if (!workCanvas) return;
    pushHistory();
    const wctx = workCanvas.getContext('2d')!;
    wctx.clearRect(0, 0, workCanvas.width, workCanvas.height);
    wctx.drawImage(resultImg, 0, 0, workCanvas.width, workCanvas.height);
    hasResult.value = true;
    paintView();
    ElMessage.success('抠图完成，可用画笔精修');
  } catch (err: any) {
    console.error(err);
    ElMessage.error(err?.message || 'AI 抠图失败，请换图重试或检查网络');
  } finally {
    processing.value = false;
    stage.value = 'idle';
    loadingText.value = '';
  }
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('结果图加载失败'));
    img.src = src;
  });
}

function canvasPoint(e: PointerEvent) {
  const vc = viewCanvas.value;
  if (!vc) return null;
  const rect = vc.getBoundingClientRect();
  const scaleX = vc.width / rect.width;
  const scaleY = vc.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

function onPointerDown(e: PointerEvent) {
  if (!hasImage.value || !workCanvas || processing.value) return;
  const pt = canvasPoint(e);
  if (!pt) return;

  if (tool.value === 'magic-eraser') {
    magicEraseAt(Math.round(pt.x), Math.round(pt.y));
    return;
  }

  pushHistory();
  drawing = true;
  lastX = pt.x;
  lastY = pt.y;
  (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
  stroke(pt.x, pt.y, pt.x, pt.y);
}

function onPointerMove(e: PointerEvent) {
  if (!drawing || tool.value === 'magic-eraser') return;
  const pt = canvasPoint(e);
  if (!pt) return;
  stroke(lastX, lastY, pt.x, pt.y);
  lastX = pt.x;
  lastY = pt.y;
}

function onPointerUp() {
  drawing = false;
}

/** 容差 0–100 → RGB 欧氏距离阈值 */
function toleranceThreshold() {
  return (tolerance.value / 100) * Math.sqrt(3 * 255 * 255);
}

function colorDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
) {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function stroke(x0: number, y0: number, x1: number, y1: number) {
  if (!workCanvas || !originCanvas) return;
  const r = brushSize.value / 2;
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(dist / Math.max(r * 0.35, 1)));

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    if (tool.value === 'eraser') {
      stampEraser(x, y, r);
    } else if (tool.value === 'bg-eraser') {
      stampBgEraser(x, y, r);
    } else if (tool.value === 'restore') {
      stampRestore(x, y, r);
    }
  }
  paintView();
  hasResult.value = true;
}

/** 普通橡皮擦：圆形区域 destination-out */
function stampEraser(x: number, y: number, r: number) {
  if (!workCanvas) return;
  const ctx = workCanvas.getContext('2d')!;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** 恢复：从原图圆形裁切贴回 */
function stampRestore(x: number, y: number, r: number) {
  if (!workCanvas || !originCanvas) return;
  const ctx = workCanvas.getContext('2d')!;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(originCanvas, 0, 0);
  ctx.restore();
}

/**
 * 背景橡皮擦：以笔刷中心颜色为采样，擦掉圆内相近色（非连续，类似 PS Discontiguous）
 */
function stampBgEraser(cx: number, cy: number, r: number) {
  if (!workCanvas) return;
  const w = workCanvas.width;
  const h = workCanvas.height;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true })!;

  const x0 = Math.max(0, Math.floor(cx - r));
  const y0 = Math.max(0, Math.floor(cy - r));
  const x1 = Math.min(w, Math.ceil(cx + r));
  const y1 = Math.min(h, Math.ceil(cy + r));
  const bw = x1 - x0;
  const bh = y1 - y0;
  if (bw <= 0 || bh <= 0) return;

  const sx = Math.min(w - 1, Math.max(0, Math.round(cx)));
  const sy = Math.min(h - 1, Math.max(0, Math.round(cy)));
  const sample = ctx.getImageData(sx, sy, 1, 1).data;
  // 笔心已透明则跳过本次采样
  if (sample[3] < 8) return;

  const thr = toleranceThreshold();
  const img = ctx.getImageData(x0, y0, bw, bh);
  const d = img.data;
  const r2 = r * r;

  for (let py = 0; py < bh; py++) {
    for (let px = 0; px < bw; px++) {
      const dx = x0 + px + 0.5 - cx;
      const dy = y0 + py + 0.5 - cy;
      if (dx * dx + dy * dy > r2) continue;
      const i = (py * bw + px) * 4;
      if (d[i + 3] < 8) continue;
      if (colorDistance(d[i], d[i + 1], d[i + 2], sample[0], sample[1], sample[2]) <= thr) {
        d[i + 3] = 0;
      }
    }
  }
  ctx.putImageData(img, x0, y0);
}

/**
 * 魔术橡皮擦：从点击处洪水填充擦除连续相近色
 */
function magicEraseAt(sx: number, sy: number) {
  if (!workCanvas) return;
  const w = workCanvas.width;
  const h = workCanvas.height;
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return;

  const ctx = workCanvas.getContext('2d', { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const start = (sy * w + sx) * 4;
  if (d[start + 3] < 8) return;

  const tr = d[start];
  const tg = d[start + 1];
  const tb = d[start + 2];
  const thr = toleranceThreshold();
  const visited = new Uint8Array(w * h);
  const stack: number[] = [sx, sy];
  visited[sy * w + sx] = 1;
  let erased = 0;

  while (stack.length) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    const i = (y * w + x) * 4;
    if (d[i + 3] < 8) continue;
    if (colorDistance(d[i], d[i + 1], d[i + 2], tr, tg, tb) > thr) continue;

    d[i + 3] = 0;
    erased++;

    const neighbors = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ] as const;
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ni = ny * w + nx;
      if (visited[ni]) continue;
      visited[ni] = 1;
      stack.push(nx, ny);
    }
  }

  if (erased > 0) {
    pushHistory();
    ctx.putImageData(img, 0, 0);
    paintView();
    hasResult.value = true;
  }
}

async function exportPng() {
  if (!workCanvas) return;
  const blob = await workCanvasToPngBlob();
  if (!blob) {
    ElMessage.error('导出失败');
    return;
  }
  outputFileSize.value = blob.size;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `matting-${canvasWidth.value}x${canvasHeight.value}-${Date.now()}.png`;
  a.click();
  URL.revokeObjectURL(a.href);
  ElMessage.success(
    `已导出 ${canvasWidth.value}×${canvasHeight.value} · ${formatBytes(blob.size)}`
  );
}

async function previewPng() {
  if (!workCanvas) return;
  const blob = await workCanvasToPngBlob();
  if (!blob) {
    ElMessage.error('预览失败');
    return;
  }
  outputFileSize.value = blob.size;
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (!win) {
    URL.revokeObjectURL(url);
    ElMessage.warning('浏览器拦截了弹窗，请允许后重试');
    return;
  }
  // 延迟释放，给新标签页加载时间
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  ElMessage.info(
    `预览 ${canvasWidth.value}×${canvasHeight.value} · ${formatBytes(blob.size)}`
  );
}

function resetAll() {
  revokeSource();
  sourceImage = null;
  workCanvas = null;
  originCanvas = null;
  hasImage.value = false;
  hasResult.value = false;
  sourceFileSize.value = 0;
  outputFileSize.value = 0;
  canvasWidth.value = 0;
  canvasHeight.value = 0;
  drawing = false;
  clearHistory();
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
  --mac-panel: rgba(255, 255, 255, 0.035);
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
  --mac-panel: rgba(0, 0, 0, 0.02);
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
  height: min(760px, 100%);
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

/* 标题栏 */
.app-window__bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 12px;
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
  min-width: 0;
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.app-window__icon {
  display: inline-flex;
  flex: none;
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

.app-window__meta {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
  color: var(--mac-text-dim);
  font-size: 12px;
  white-space: nowrap;
}

/* ———————————— 窗口内容 ———————————— */
.matting-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 14px 16px 16px;
}

.page-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.page-subtitle {
  margin: 4px 0 0;
  color: var(--mac-text-dim);
  font-size: 12px;
  line-height: 1.45;
}

.hidden-input {
  display: none;
}

/* 空状态 */
.empty-wrap {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 12px 0 16px;
}

.dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  width: min(560px, 100%);
  min-height: 300px;
  padding: 24px 18px;
  border: 1.5px dashed var(--mac-border);
  border-radius: 12px;
  background: var(--mac-hover);
  text-align: center;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background 0.15s ease,
    box-shadow 0.15s ease;
}

.dropzone:hover {
  border-color: color-mix(in oklab, var(--mac-accent) 55%, transparent);
  background: var(--mac-hover-strong);
}

.dropzone--active {
  border-color: var(--mac-accent);
  background: color-mix(in oklab, var(--mac-accent) 14%, transparent);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.dropzone__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: color-mix(in oklab, var(--mac-accent) 18%, transparent);
  color: var(--mac-accent);
}

.dropzone__icon svg {
  width: 27px;
  height: 27px;
}

.dropzone__title {
  margin: 0;
  color: var(--mac-text);
  font-size: 14px;
  font-weight: 600;
}

.dropzone__hint {
  margin: 0;
  color: var(--mac-text-dim);
  font-size: 12px;
}

/* 编辑区 */
.matting-body {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 12px;
  min-height: 0;
  margin-top: 12px;
}

.canvas-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
}

.panel-head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--mac-hairline);
}

.panel-head__title {
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.panel-head__meta {
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11px;
  white-space: nowrap;
}

.checker {
  background-color: color-mix(in oklab, var(--mac-window) 72%, transparent);
  background-image:
    linear-gradient(45deg, var(--mac-hover) 25%, transparent 25%),
    linear-gradient(-45deg, var(--mac-hover) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, var(--mac-hover) 75%),
    linear-gradient(-45deg, transparent 75%, var(--mac-hover) 75%);
  background-size: 16px 16px;
  background-position: 0 0, 0 8px, 8px -8px, -8px 0;
}

.canvas-stage {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 16px;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
}

.canvas-stage :deep(.el-loading-mask) {
  border-radius: 10px;
  background: color-mix(in oklab, var(--mac-window) 74%, transparent);
}

.canvas-stage :deep(.el-loading-text) {
  color: var(--mac-text);
  font-size: 12px;
}

.canvas-stage :deep(.el-loading-spinner .circular) {
  width: 30px;
  height: 30px;
}

.canvas-stage :deep(.el-loading-spinner .path) {
  stroke: var(--mac-accent);
}

.view-canvas {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: min(62vh, 580px);
  border-radius: 8px;
  box-shadow: 0 10px 28px -12px rgba(0, 0, 0, 0.5);
}

/* 右侧工具栏 */
.matting-side {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  padding-right: 2px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
}

.card {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
}

.card__title {
  margin: 0;
  color: var(--mac-text-dim);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.card__note {
  margin: 0;
  color: var(--mac-text-dim);
  font-size: 11px;
  line-height: 1.5;
}

.tool-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tool-btn {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: var(--mac-hover);
  color: var(--mac-text);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.tool-btn:hover:not(:disabled) {
  background: var(--mac-hover-strong);
}

.tool-btn--active {
  border-color: color-mix(in oklab, var(--mac-accent) 55%, transparent);
  background: color-mix(in oklab, var(--mac-accent) 16%, transparent);
  color: var(--mac-accent);
}

.tool-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.tool-btn:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: 1px;
}

.tool-btn__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.tool-btn__label {
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.25;
}

.tool-btn__hint {
  font-size: 10.5px;
  font-weight: 400;
  line-height: 1.3;
  opacity: 0.7;
}

.tool-icon {
  display: inline-flex;
  flex: none;
  width: 18px;
  height: 18px;
}

.tool-icon :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

.slider-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 2px;
  color: var(--mac-text-dim);
  font-size: 12px;
}

.slider-value {
  color: var(--mac-text);
  font-family: var(--mac-mono);
  font-size: 11.5px;
}

.slider {
  width: 100%;
  height: 18px;
  margin: 0;
  accent-color: var(--mac-accent);
  cursor: pointer;
}

.slider:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.info-box {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 9px 11px;
  border: 1px solid var(--mac-hairline);
  border-radius: 9px;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
  font-family: var(--mac-mono);
  font-size: 11px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.info-row > span:first-child {
  color: var(--mac-text-dim);
}

.info-row--divider {
  padding-top: 5px;
  border-top: 1px solid var(--mac-hairline);
}

.side-actions {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

/* 按钮 */
.mac-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 30px;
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

.mac-btn--sm {
  height: 28px;
  font-size: 12px;
}

.mac-btn--block {
  width: 100%;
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

.btn-spinner {
  width: 13px;
  height: 13px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: btn-spin 0.7s linear infinite;
}

@keyframes btn-spin {
  to {
    transform: rotate(360deg);
  }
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

@media (max-width: 860px) {
  .matting-content {
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
  }

  .matting-body {
    display: flex;
    flex: none;
    flex-direction: column;
  }

  .canvas-panel {
    flex: none;
    min-height: 340px;
  }

  .matting-side {
    overflow: visible;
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
  }

  .app-window__meta {
    display: none;
  }

  .matting-content {
    padding: 12px 12px 14px;
  }

  .page-title {
    font-size: 16px;
  }

  .dropzone {
    min-height: 230px;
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
  .mac-btn,
  .dropzone,
  .tool-btn {
    transition: none;
  }

  .btn-spinner {
    animation: none;
  }
}
</style>
