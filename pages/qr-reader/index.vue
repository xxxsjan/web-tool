<template>
  <ClientOnly>
    <div class="mx-auto w-full max-w-7xl px-3 pb-12 sm:px-4">
      <header class="gh-page-header">
        <h1>二维码识别</h1>
        <p>Ctrl + V 粘贴图片 · 拖拽 · 选择文件，一键解码</p>
      </header>

    <div
      class="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      <!-- 左：识别主区（上下布局） -->
      <section class="flex flex-col gap-4">
        <!-- 上：图片上传 -->
        <div class="overflow-hidden rounded-2xl tool-panel flex min-h-[260px] flex-col p-4 sm:p-5">
          <div class="mb-1 flex items-center justify-between">
            <span class="text-sm font-medium text-base-content">图片</span>
            <span class="font-mono text-[11px] text-base-content/40">
              Ctrl + V 粘贴
            </span>
          </div>

          <!-- Drop zone -->
          <label
            class="qr-drop relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border-2 border-dashed px-4 text-center transition-all"
            :class="{
              'border-primary/70 bg-primary/10 ring-2 ring-primary/40': isDragging,
              'border-app-strong hover:border-primary/50 hover:bg-base-100/40': !isDragging,
            }"
          >
            <input
              type="file"
              accept="image/*"
              class="hidden"
              @change="onFilePick"
            />

            <!-- 有图：预览 -->
            <template v-if="imageUrl">
              <img
                :src="imageUrl"
                alt="preview"
                class="max-h-[220px] max-w-full rounded-md object-contain"
              />
              <button
                type="button"
                class="btn btn-ghost btn-xs absolute right-2 top-2"
                @click.stop="clearAll"
              >
                清除
              </button>
            </template>

            <!-- 无图：占位 -->
            <template v-else>
              <span
                class="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <rect x="3" y="4" width="18" height="16" rx="2.5" />
                  <circle cx="8.5" cy="9.5" r="1.6" />
                  <path d="m21 15.5-4.5-4.5L6 21" />
                </svg>
              </span>
              <span class="text-sm font-medium text-base-content">
                点击 / 拖拽图片到此处
              </span>
              <span class="text-xs text-base-content/50">
                支持 PNG · JPG · WebP · BMP · GIF
              </span>
            </template>
          </label>

          <!-- 状态行 -->
          <div
            v-if="loading"
            class="mt-2 flex items-center gap-2 text-xs text-primary"
          >
            <span class="loading loading-spinner loading-xs" />
            识别中…
          </div>
          <div
            v-else-if="error"
            class="mt-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error"
          >
            {{ error }}
          </div>
        </div>

        <!-- 下：识别结果 -->
        <div class="overflow-hidden rounded-2xl tool-panel flex min-h-[260px] flex-col gap-3 p-4 sm:p-5">
          <div class="mb-1 flex items-center justify-between">
            <span class="text-sm font-medium text-base-content">识别结果</span>
            <span
              v-if="result"
              class="font-mono text-[11px] text-base-content/40"
            >
              {{ result.length }} 字符
            </span>
          </div>

          <textarea
            v-model="result"
            readonly
            class="textarea textarea-bordered min-h-[140px] flex-1 w-full resize-none text-sm"
            :placeholder="result ? '' : '识别到的内容会显示在这里…'"
            spellcheck="false"
          />

          <!-- 按钮栏 -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="btn btn-primary btn-sm"
              :disabled="!result"
              @click="copyResult"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              复制
            </button>

            <button
              v-if="isUrl"
              type="button"
              class="btn btn-success btn-sm"
              @click="openUrl"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <path d="M15 3h6v6" />
                <path d="M10 14 21 3" />
              </svg>
              打开链接
            </button>

            <button
              type="button"
              class="btn btn-ghost btn-sm border border-app-strong"
              :disabled="!imageUrl && !result"
              @click="clearAll"
            >
              清空
            </button>

            <span
              v-if="copied"
              class="ml-auto text-xs text-success"
            >
              ✓ 已复制
            </span>
          </div>
        </div>
      </section>

      <!-- 右：历史记录（全高） -->
      <aside
        class="overflow-hidden rounded-2xl tool-panel flex min-h-[560px] flex-col lg:min-h-[600px]"
      >
        <div
          class="flex shrink-0 items-center justify-between gap-2 border-b border-base-content/10 px-4 py-2.5"
        >
          <span class="text-sm font-medium text-base-content">历史记录</span>
          <div class="flex items-center gap-2">
            <span class="font-mono text-[11px] text-base-content/40">
              {{ history.length }} / 10
            </span>
            <button
              type="button"
              class="btn btn-ghost btn-xs border border-app-strong"
              :disabled="!history.length"
              @click="clearHistory"
            >
              清空
            </button>
          </div>
        </div>

        <div
          v-if="history.length"
          class="min-h-0 flex-1 overflow-y-auto"
        >
          <ul class="divide-y divide-base-content/10">
            <li
              v-for="item in history"
              :key="item.id"
              class="group flex items-start gap-3 px-4 py-2.5 transition-colors hover:bg-base-content/[0.03]"
            >
              <button
                type="button"
                class="min-w-0 flex-1 text-left"
                :title="item.text"
                @click="restoreFromHistory(item)"
              >
                <div
                  class="truncate text-sm text-base-content group-hover:text-primary"
                >
                  {{ item.text }}
                </div>
                <div
                  class="mt-0.5 flex items-center gap-2 text-[11px] text-base-content/40"
                >
                  <span>{{ formatTime(item.time) }}</span>
                  <span
                    v-if="/^https?:\/\/.+$/i.test(item.text.trim())"
                    class="rounded bg-success/10 px-1.5 py-[1px] text-[10px] text-success"
                  >
                    URL
                  </span>
                </div>
              </button>

              <div class="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  class="btn btn-ghost btn-xs"
                  title="复制"
                  @click.stop="copyText(item.text)"
                >
                  复制
                </button>
                <button
                  v-if="/^https?:\/\/.+$/i.test(item.text.trim())"
                  type="button"
                  class="btn btn-ghost btn-xs"
                  title="打开链接"
                  @click.stop="window.open(item.text.trim(), '_blank', 'noopener,noreferrer')"
                >
                  打开
                </button>
                <button
                  type="button"
                  class="btn btn-ghost btn-xs text-error hover:bg-error/10"
                  title="删除"
                  @click.stop="removeFromHistory(item.id)"
                >
                  ✕
                </button>
              </div>
            </li>
          </ul>
        </div>

        <!-- 空状态占位 -->
        <div
          v-else
          class="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-4 text-center"
        >
          <span
            class="flex h-10 w-10 items-center justify-center rounded-full bg-base-content/5 text-base-content/30"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="1.6"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" stroke-linecap="round" />
            </svg>
          </span>
          <p class="text-xs text-base-content/40">
            识别成功后会自动保存在这里
          </p>
        </div>
      </aside>
    </div>
    </div>
    <template #fallback>
      <div class="mx-auto w-full max-w-5xl px-3 py-24 text-center text-sm text-base-content/50">
        正在加载二维码识别器…
      </div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
definePageMeta({
  tool: true,
  title: '二维码识别',
  icon: 'qr-code',
  group: '工具',
});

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
.gh-page-header {
  margin-bottom: 1.25rem;
  text-align: left;
}
.gh-page-header h1 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
}
.gh-page-header p {
  margin: 4px 0 0;
  font-size: 0.8rem;
  color: color-mix(in oklab, var(--color-base-content) 55%, transparent);
}
</style>
