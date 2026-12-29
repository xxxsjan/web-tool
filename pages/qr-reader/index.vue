<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">二维码识别</span>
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
        aria-label="二维码识别窗口"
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
              title="清空当前内容"
              aria-label="清空当前内容"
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
            <span class="app-window__icon" :style="iconStyle('/qr-reader')">
              <span class="app-window__glyph" v-html="iconSvg('/qr-reader')" aria-hidden="true" />
            </span>
            <span>二维码识别</span>
          </div>

          <div class="app-window__meta" data-no-drag>
            <span>Ctrl + V 粘贴 · 拖拽 · 选择文件</span>
          </div>
        </div>

        <!-- 窗口主体 -->
        <div class="qr-body">
          <!-- 左侧：上传 + 结果 -->
          <section class="qr-main">
            <div class="page-head">
              <h1 class="page-title">二维码识别</h1>
              <p class="page-subtitle">Ctrl + V 粘贴图片 · 拖拽 · 选择文件，一键解码</p>
            </div>

            <!-- 图片上传 -->
            <div class="card card--upload">
              <div class="card__head">
                <span class="card__title">图片</span>
                <span class="card__hint">Ctrl + V 粘贴</span>
              </div>

              <label
                class="dropzone"
                :class="{ 'dropzone--active': isDragging }"
              >
                <input
                  type="file"
                  accept="image/*"
                  class="hidden-input"
                  @change="onFilePick"
                />

                <!-- 有图：预览 -->
                <template v-if="imageUrl">
                  <img :src="imageUrl" alt="preview" class="dropzone__img" />
                  <button
                    type="button"
                    class="mac-btn mac-btn--small dropzone__clear"
                    @click.stop="clearAll"
                  >
                    清除
                  </button>
                </template>

                <!-- 无图：占位 -->
                <template v-else>
                  <span class="dropzone__icon">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="1.6"
                      aria-hidden="true"
                    >
                      <rect x="3" y="4" width="18" height="16" rx="2.5" />
                      <circle cx="8.5" cy="9.5" r="1.6" />
                      <path d="m21 15.5-4.5-4.5L6 21" />
                    </svg>
                  </span>
                  <span class="dropzone__title">点击 / 拖拽图片到此处</span>
                  <span class="dropzone__hint">支持 PNG · JPG · WebP · BMP · GIF</span>
                </template>
              </label>

              <!-- 状态行 -->
              <div v-if="loading" class="status">
                <span class="spinner" aria-hidden="true" />
                识别中…
              </div>
              <div v-else-if="error" class="error-banner" role="alert">
                {{ error }}
              </div>
            </div>

            <!-- 识别结果 -->
            <div class="card card--result">
              <div class="card__head">
                <span class="card__title">识别结果</span>
                <span v-if="result" class="card__hint">{{ result.length }} 字符</span>
              </div>

              <textarea
                v-model="result"
                readonly
                class="qr-result"
                :placeholder="result ? '' : '识别到的内容会显示在这里…'"
                spellcheck="false"
              />

              <div class="result-actions">
                <button
                  type="button"
                  class="mac-btn mac-btn--small mac-btn--primary"
                  :disabled="!result"
                  @click="copyResult"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  复制
                </button>

                <button
                  v-if="isUrl"
                  type="button"
                  class="mac-btn mac-btn--small mac-btn--success"
                  @click="openUrl"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <path d="M15 3h6v6" />
                    <path d="M10 14 21 3" />
                  </svg>
                  打开链接
                </button>

                <button
                  type="button"
                  class="mac-btn mac-btn--small"
                  :disabled="!imageUrl && !result"
                  @click="clearAll"
                >
                  清空
                </button>

                <span v-if="copied" class="copied-tip">✓ 已复制</span>
              </div>
            </div>
          </section>

          <!-- 右侧：历史记录 -->
          <aside class="qr-history">
            <div class="history-head">
              <div class="history-head__title">
                <span>历史记录</span>
                <span class="history-count">{{ history.length }} / 10</span>
              </div>
              <button
                type="button"
                class="mac-btn mac-btn--small"
                :disabled="!history.length"
                @click="clearHistory"
              >
                清空
              </button>
            </div>

            <div v-if="history.length" class="history-list">
              <ul>
                <li
                  v-for="item in history"
                  :key="item.id"
                  class="history-item"
                >
                  <button
                    type="button"
                    class="history-item__main"
                    :title="item.text"
                    @click="restoreFromHistory(item)"
                  >
                    <div class="history-item__text">{{ item.text }}</div>
                    <div class="history-item__meta">
                      <span>{{ formatTime(item.time) }}</span>
                      <span v-if="isHistoryUrl(item.text)" class="url-badge">URL</span>
                    </div>
                  </button>

                  <div class="history-item__actions">
                    <button
                      type="button"
                      class="mac-btn mac-btn--small"
                      title="复制"
                      @click.stop="copyText(item.text)"
                    >
                      复制
                    </button>
                    <button
                      v-if="isHistoryUrl(item.text)"
                      type="button"
                      class="mac-btn mac-btn--small"
                      title="打开链接"
                      @click.stop="openHistoryUrl(item.text)"
                    >
                      打开
                    </button>
                    <button
                      type="button"
                      class="mac-btn mac-btn--small mac-btn--danger"
                      title="删除"
                      aria-label="删除"
                      @click.stop="removeFromHistory(item.id)"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              </ul>
            </div>

            <!-- 空状态占位 -->
            <div v-else class="history-empty">
              <span class="history-empty__icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="1.6"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" stroke-linecap="round" />
                </svg>
              </span>
              <p>识别成功后会自动保存在这里</p>
            </div>
          </aside>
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
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  tool: true,
  title: '二维码识别',
  icon: 'qr-code',
  group: '工具',
  layout: false,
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

/* ---------- 历史记录类型 ---------- */
interface HistoryItem {
  id: number;
  text: string;
  time: number; // timestamp ms
}
const HISTORY_KEY = 'qr-reader-history';
const HISTORY_MAX = 10;

const imageUrl = ref<string>('');
const result = ref<string>('');
const loading = ref(false);
const error = ref('');
const isDragging = ref(false);
const copied = ref(false);
const history = ref<HistoryItem[]>([]);

let currentObjectUrl: string | null = null;
let copiedTimer: ReturnType<typeof setTimeout> | null = null;

// jsqr 动态加载缓存（只在浏览器端可用）
let jsQRFn: ((data: Uint8ClampedArray, width: number, height: number) => { data: string } | null) | null = null;

/** 是否为 http(s) 链接 */
const isUrl = computed(() => /^https?:\/\/.+$/i.test(result.value.trim()));

function isHistoryUrl(text: string) {
  return /^https?:\/\/.+$/i.test(text.trim());
}

function openHistoryUrl(text: string) {
  if (!isHistoryUrl(text)) return;
  window.open(text.trim(), '_blank', 'noopener,noreferrer');
}

/* ---------- 历史记录持久化 ---------- */

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (it) =>
        it && typeof it.id === 'number' && typeof it.text === 'string' && typeof it.time === 'number',
    );
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value));
  } catch {
    /* quota exceeded / 隐私模式 — 忽略 */
  }
}

function pushHistory(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const now = Date.now();
  // 去重：已存在的先移除
  history.value = history.value.filter((it) => it.text !== trimmed);
  history.value.unshift({ id: now, text: trimmed, time: now });
  // 限长
  if (history.value.length > HISTORY_MAX) {
    history.value = history.value.slice(0, HISTORY_MAX);
  }
  saveHistory();
}

function removeFromHistory(id: number) {
  history.value = history.value.filter((it) => it.id !== id);
  saveHistory();
}

function clearHistory() {
  history.value = [];
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    /* ignore */
  }
}

function restoreFromHistory(item: HistoryItem) {
  result.value = item.text;
  error.value = '';
}

function formatTime(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  if (sameDay) return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/* ---------- 事件绑定（全部原生 addEventListener，避免依赖 VueUse） ---------- */

function hasImageInDataTransfer(dt: DataTransfer | null) {
  if (!dt) return false;
  for (const item of Array.from(dt.items || [])) {
    if (item.kind === 'file' && item.type.startsWith('image/')) return true;
  }
  for (const file of Array.from(dt.files || [])) {
    if (file.type.startsWith('image/')) return true;
  }
  return false;
}

function handlePaste(e: ClipboardEvent) {
  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of Array.from(items)) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      e.preventDefault();
      const file = item.getAsFile();
      if (file) void processFile(file);
      return;
    }
  }
}

function handleDragOver(e: DragEvent) {
  if (!hasImageInDataTransfer(e.dataTransfer)) return;
  e.preventDefault();
  isDragging.value = true;
}

function handleDragLeave(e: DragEvent) {
  // 只有真的离开窗口才复位（relatedTarget 为 null）
  if ((e as DragEvent & { relatedTarget?: Node | null }).relatedTarget === null) {
    isDragging.value = false;
  }
}

function handleDrop(e: DragEvent) {
  if (!hasImageInDataTransfer(e.dataTransfer)) return;
  e.preventDefault();
  isDragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) void processFile(file);
}

onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);

  history.value = loadHistory();
  document.addEventListener('paste', handlePaste);
  window.addEventListener('dragover', handleDragOver);
  window.addEventListener('dragleave', handleDragLeave);
  window.addEventListener('drop', handleDrop);
  // 动态加载 jsqr（只在浏览器端执行）
  import('jsqr').then((mod) => {
    jsQRFn = mod.default || (mod as any).jsQR;
  }).catch(() => {
    error.value = '二维码识别库加载失败，请刷新重试';
  });
});

onUnmounted(() => {
  window.clearInterval(clockTimer);
  window.removeEventListener('resize', onResize);
  if (copiedTimer) clearTimeout(copiedTimer);
  document.removeEventListener('paste', handlePaste);
  window.removeEventListener('dragover', handleDragOver);
  window.removeEventListener('dragleave', handleDragLeave);
  window.removeEventListener('drop', handleDrop);
});

/* ---------- 文件输入 ---------- */

function onFilePick(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) void processFile(file);
  input.value = '';
}

/* ---------- 核心：处理文件 → 识别 ---------- */

async function processFile(file: File) {
  if (!file.type.startsWith('image/')) {
    error.value = '请选择图片文件';
    return;
  }

  if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);

  loading.value = true;
  error.value = '';
  result.value = '';

  try {
    const url = URL.createObjectURL(file);
    currentObjectUrl = url;
    imageUrl.value = url;

    const img = await loadImage(file);

    // 缩放（jsQR 建议 ≤ 2048px）
    const maxSide = 2048;
    let { width, height } = img;
    const ratio = Math.min(1, maxSide / Math.max(width, height));
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas 不可用');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height);

    if (!jsQRFn) {
      throw new Error('识别库尚未就绪，请稍后再试');
    }
    const code = jsQRFn(imageData.data, width, height);

    if (code?.data) {
      result.value = code.data;
      pushHistory(code.data);
    } else {
      error.value = '未识别到二维码，请换一张清晰的图片试试';
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : '识别失败';
    error.value = msg;
  } finally {
    loading.value = false;
  }
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('图片加载失败'));
    };
    img.src = url;
  });
}

/* ---------- 结果操作 ---------- */

async function copyResult() {
  if (!result.value) return;
  await copyText(result.value);
}

async function copyText(text: string) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    copied.value = true;
    if (copiedTimer) clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      copied.value = false;
    }, 1600);
  } catch {
    error.value = '复制失败，请手动选择文本复制';
  }
}

function openUrl() {
  if (!isUrl.value) return;
  window.open(result.value.trim(), '_blank', 'noopener,noreferrer');
}

function clearAll() {
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
  imageUrl.value = '';
  result.value = '';
  error.value = '';
  copied.value = false;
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
  --mac-success: #30d158;
  --mac-dock: rgba(255, 255, 255, 0.15);
  --mac-shadow: rgba(0, 0, 0, 0.55);
  --mac-tile-shadow:
    0 10px 18px -8px rgba(0, 0, 0, 0.55),
    0 2px 6px -1px rgba(0, 0, 0, 0.25);
  --mac-tip: rgba(24, 24, 30, 0.88);
  --mac-focus: rgba(255, 255, 255, 0.88);
  --mac-editor-bg: rgba(0, 0, 0, 0.26);
  --mac-panel: rgba(255, 255, 255, 0.035);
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
  --mac-success: #248a3d;
  --mac-dock: rgba(255, 255, 255, 0.46);
  --mac-shadow: rgba(15, 23, 42, 0.22);
  --mac-tile-shadow:
    0 10px 18px -10px rgba(15, 23, 42, 0.38),
    0 2px 6px -1px rgba(15, 23, 42, 0.14);
  --mac-tip: rgba(255, 255, 255, 0.95);
  --mac-focus: #007aff;
  --mac-editor-bg: rgba(0, 0, 0, 0.035);
  --mac-panel: rgba(0, 0, 0, 0.02);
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
  width: min(1100px, 100%);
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

/* ———————————— 窗口主体：左主区 + 右历史 ———————————— */
.qr-body {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
  min-height: 0;
}

.qr-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  min-height: 0;
  padding: 16px 18px 18px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
}

.qr-main::-webkit-scrollbar,
.history-list::-webkit-scrollbar,
.qr-result::-webkit-scrollbar {
  width: 9px;
}

.qr-main::-webkit-scrollbar-track,
.history-list::-webkit-scrollbar-track,
.qr-result::-webkit-scrollbar-track {
  background: transparent;
}

.qr-main::-webkit-scrollbar-thumb,
.history-list::-webkit-scrollbar-thumb,
.qr-result::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-text) 24%, transparent);
  background-clip: padding-box;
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

.card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
}

.card--upload {
  flex: 1 0 auto;
}

.card--result {
  flex: 1 0 auto;
}

.card__head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.card__title {
  color: var(--mac-text-dim);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.card__hint {
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11px;
}

/* 拖放区 */
.dropzone {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 170px;
  padding: 16px;
  overflow: hidden;
  border: 1.5px dashed var(--mac-border);
  border-radius: 10px;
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

.hidden-input {
  display: none;
}

.dropzone__img {
  max-width: 100%;
  max-height: 190px;
  border-radius: 8px;
  object-fit: contain;
  box-shadow: 0 6px 18px -8px rgba(0, 0, 0, 0.45);
}

.dropzone__clear {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
}

.dropzone__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: color-mix(in oklab, var(--mac-accent) 18%, transparent);
  color: var(--mac-accent);
}

.dropzone__icon svg {
  width: 24px;
  height: 24px;
}

.dropzone__title {
  color: var(--mac-text);
  font-size: 13px;
  font-weight: 600;
}

.dropzone__hint {
  color: var(--mac-text-dim);
  font-size: 11.5px;
}

/* 状态 / 错误 */
.status {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--mac-accent);
  font-size: 12px;
}

.spinner {
  width: 13px;
  height: 13px;
  border: 2px solid color-mix(in oklab, var(--mac-accent) 35%, transparent);
  border-top-color: var(--mac-accent);
  border-radius: 50%;
  animation: qr-spin 0.7s linear infinite;
}

@keyframes qr-spin {
  to {
    transform: rotate(360deg);
  }
}

.error-banner {
  padding: 8px 11px;
  border: 1px solid color-mix(in oklab, var(--mac-danger) 45%, transparent);
  border-radius: 8px;
  background: color-mix(in oklab, var(--mac-danger) 14%, transparent);
  color: var(--mac-danger);
  font-size: 12px;
  line-height: 1.45;
}

/* 识别结果 */
.qr-result {
  flex: 1;
  width: 100%;
  min-height: 120px;
  padding: 11px 13px;
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  outline: none;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
  font-family: var(--mac-mono);
  font-size: 12.5px;
  line-height: 1.65;
  resize: none;
  user-select: text;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.qr-result::placeholder {
  color: var(--mac-text-dim);
  opacity: 1;
}

.qr-result:focus {
  border-color: color-mix(in oklab, var(--mac-accent) 70%, transparent);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.result-actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}

.result-actions .mac-btn svg {
  width: 13px;
  height: 13px;
}

.copied-tip {
  margin-left: auto;
  color: var(--mac-success);
  font-size: 11.5px;
  font-weight: 600;
}

/* 历史记录 */
.qr-history {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  border-left: 1px solid var(--mac-hairline);
}

.history-head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--mac-hairline);
}

.history-head__title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.history-count {
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11px;
  font-weight: 400;
}

.history-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
}

.history-list ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.history-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--mac-hairline);
  transition: background 0.15s ease;
}

.history-item:hover {
  background: var(--mac-hover);
}

.history-item__main {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.history-item__text {
  overflow: hidden;
  color: var(--mac-text);
  font-size: 12.5px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.15s ease;
}

.history-item:hover .history-item__text {
  color: var(--mac-accent);
}

.history-item__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 3px;
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 10.5px;
}

.url-badge {
  padding: 1px 5px;
  border-radius: 4px;
  background: color-mix(in oklab, var(--mac-success) 16%, transparent);
  color: color-mix(in oklab, var(--mac-success) 80%, var(--mac-text));
  font-family: var(--mac-font);
  font-size: 10px;
  font-weight: 600;
}

.history-item__actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
}

.history-item__actions .mac-btn {
  height: 24px;
  padding: 0 8px;
  font-size: 11.5px;
}

.history-empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 180px;
  padding: 24px 16px;
  color: var(--mac-text-dim);
  text-align: center;
}

.history-empty__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--mac-hover);
  color: var(--mac-text-dim);
}

.history-empty__icon svg {
  width: 22px;
  height: 22px;
}

.history-empty p {
  margin: 0;
  font-size: 12px;
}

/* 按钮 */
.mac-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 5px;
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

.mac-btn--small {
  height: 26px;
  padding: 0 10px;
  font-size: 12px;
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

.mac-btn--success {
  border-color: transparent;
  background: var(--mac-success);
  color: #fff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24);
}

.mac-btn--success:hover:not(:disabled) {
  background: var(--mac-success);
  filter: brightness(1.08);
}

.mac-btn--danger {
  color: var(--mac-danger);
}

.mac-btn--danger:hover:not(:disabled) {
  border-color: color-mix(in oklab, var(--mac-danger) 35%, transparent);
  background: color-mix(in oklab, var(--mac-danger) 16%, transparent);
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
  }

  .app-window__meta {
    display: none;
  }

  .qr-body {
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
  }

  .qr-main {
    flex: none;
    padding: 12px 12px 14px;
    overflow: visible;
  }

  .qr-history {
    flex: none;
    border-left: 0;
    border-top: 1px solid var(--mac-hairline);
  }

  .history-list {
    overflow: visible;
  }

  .page-title {
    font-size: 16px;
  }

  .dropzone {
    min-height: 150px;
  }

  .qr-result {
    min-height: 110px;
    font-size: 16px;
  }

  .history-empty {
    min-height: 130px;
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

  .history-item {
    flex-wrap: wrap;
  }

  .history-item__actions {
    margin-left: auto;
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
  .qr-result {
    transition: none;
  }

  .spinner {
    animation: none;
  }
}
</style>
