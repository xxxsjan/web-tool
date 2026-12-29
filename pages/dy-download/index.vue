<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">抖音无水印下载</span>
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
        aria-label="抖音无水印下载窗口"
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
              title="清空"
              aria-label="清空"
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
            <span class="app-window__icon" :style="iconStyle('/dy-download')">
              <span class="app-window__glyph" v-html="iconSvg('/dy-download')" aria-hidden="true" />
            </span>
            <span>抖音无水印下载</span>
          </div>

          <div class="app-window__meta" data-no-drag>
            <span>粘贴分享口令 → 选择画质 → 下载视频或音频</span>
          </div>
        </div>

        <!-- 窗口主体 -->
        <div class="app-window__body">
          <div class="dy-download-page dy-content">
    <header class="gh-page-header">
      <h1 class="gh-page-title">抖音无水印下载</h1>
      <p class="gh-page-subtitle">
        粘贴分享口令 → 选择画质 → 下载视频或音频
      </p>
    </header>

    <section
      class="overflow-hidden rounded-2xl tool-panel"
    >
      <div class="space-y-4 p-4 sm:p-5">
        <div>
          <label
            for="shareText"
            class="mb-1 block text-sm font-medium text-base-content"
          >
            抖音口令 / 链接
          </label>
          <textarea
            id="shareText"
            v-model="inputText"
            class="textarea textarea-bordered w-full"
            rows="4"
            placeholder="粘贴抖音分享口令，例如：… https://v.douyin.com/xxxxx/ 复制此链接…"
          />
        </div>

        <div>
          <p class="mb-2 text-sm font-medium text-base-content/70">下载类型</p>
          <div class="grid grid-cols-3 gap-2">
            <button
              type="button"
              class="btn btn-sm sm:btn-md"
              :class="
                downloadMode === 'video'
                  ? 'btn-primary'
                  : 'btn-ghost border border-app-strong'
              "
              :disabled="loading || downloading"
              @click="downloadMode = 'video'"
            >
              仅视频
            </button>
            <button
              type="button"
              class="btn btn-sm sm:btn-md"
              :class="
                downloadMode === 'audio'
                  ? 'btn-primary'
                  : 'btn-ghost border border-app-strong'
              "
              :disabled="loading || downloading"
              @click="downloadMode = 'audio'"
            >
              仅音频
            </button>
            <button
              type="button"
              class="btn btn-sm sm:btn-md"
              :class="
                downloadMode === 'image'
                  ? 'btn-primary'
                  : 'btn-ghost border border-app-strong'
              "
              :disabled="loading || downloading"
              @click="downloadMode = 'image'"
            >
              仅图文
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            class="btn btn-primary flex-1"
            :disabled="loading || downloading"
            @click="parseShare"
          >
            <span v-if="loading" class="loading loading-spinner loading-sm" />
            {{ loading ? '解析中…' : '解析口令' }}
          </button>
          <button
            type="button"
            class="btn btn-ghost border border-app-strong sm:w-28"
            :disabled="loading || downloading || !inputText"
            @click="resetAll"
          >
            清空
          </button>
        </div>

        <div
          v-if="errorMessage"
          class="rounded-xl border border-error/30 bg-error/10 px-3 py-2.5 text-sm text-error"
        >
          {{ errorMessage }}
        </div>
      </div>

      <div
        v-if="result"
        class="space-y-4 tool-panel-foot p-4 sm:p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0 flex-1">
            <h2 class="truncate text-lg font-semibold text-base-content">
              {{ result.title }}
            </h2>
            <p v-if="result.author" class="mt-1 text-sm text-base-content/60">
              @{{ result.author }}
            </p>
          </div>
          <span class="badge badge-ghost shrink-0">ID {{ result.awemeId }}</span>
        </div>

        <!-- 视频元信息 -->
        <div
          v-if="metaChips.length"
          class="flex flex-wrap gap-2"
        >
          <span
            v-for="chip in metaChips"
            :key="chip"
            class="badge badge-outline border-app-strong text-base-content/80"
          >
            {{ chip }}
          </span>
        </div>

        <div
          v-if="result.images?.length || result.cover || selectedVideoUrl"
          class="overflow-hidden rounded-xl border border-app bg-neutral"
        >
          <!-- 图文模式：图片网格 -->
          <div
            v-if="downloadMode === 'image' && result.images?.length"
            class="grid max-h-[360px] grid-cols-3 gap-1 overflow-y-auto p-2"
          >
            <button
              v-for="(img, idx) in result.images"
              :key="idx"
              type="button"
              class="group relative aspect-square overflow-hidden rounded-md"
              :title="`第 ${idx + 1} 张 · 点击查看原图`"
              @click="openImagePreview(idx)"
            >
              <img
                :src="buildImageProxyUrl(img.url, 'thumb')"
                :alt="`第 ${idx + 1} 张`"
                loading="lazy"
                class="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <div
                class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-1 bg-gradient-to-t from-black/60 via-black/25 to-transparent px-1.5 py-1"
              >
                <span
                  class="text-[10px] font-medium text-white/90 drop-shadow"
                >
                  #{{ idx + 1 }}
                </span>
                <span
                  v-if="img.width && img.height"
                  class="rounded bg-black/50 px-1 py-px text-[9px] tabular-nums text-white/90"
                >
                  {{ img.width }}×{{ img.height }}
                </span>
              </div>
            </button>
          </div>

          <video
            v-else-if="downloadMode === 'video' && previewVideoUrl"
            :key="selectedVideoUrl"
            :src="previewVideoUrl"
            :poster="result.cover || undefined"
            controls
            playsinline
            class="mx-auto max-h-[320px] w-full object-contain"
          />
          <img
            v-else-if="result.cover"
            :src="result.cover"
            alt="封面"
            class="mx-auto max-h-[320px] w-full object-contain"
          />
        </div>

        <!-- 画质选择 -->
        <div v-if="downloadMode === 'video' && qualityOptions.length">
          <p class="mb-2 text-sm font-medium text-base-content/70">
            选择画质
          </p>
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              v-for="item in qualityOptions"
              :key="item.ratio"
              type="button"
              class="btn h-auto min-h-12 flex-col gap-0.5 py-2"
              :class="
                selectedRatio === item.ratio
                  ? 'btn-primary'
                  : 'btn-ghost border border-app-strong'
              "
              :disabled="downloading || !item.available"
              @click="selectedRatio = item.ratio"
            >
              <span class="text-sm font-semibold">{{ item.label }}</span>
              <span class="text-[11px] font-normal opacity-80">
                {{ formatSize(item.size) }}
              </span>
            </button>
          </div>
        </div>

        <!-- 图片格式选择（仅图文模式） -->
        <div v-if="downloadMode === 'image' && result.images?.length">
          <p class="mb-2 text-sm font-medium text-base-content/70">
            下载格式
          </p>
          <div class="grid grid-cols-3 gap-2">
            <button
              type="button"
              class="btn btn-sm sm:btn-md"
              :class="
                imageFormat === 'webp'
                  ? 'btn-primary'
                  : 'btn-ghost border border-app-strong'
              "
              :disabled="downloading"
              @click="imageFormat = 'webp'"
            >
              WebP 原格式
            </button>
            <button
              type="button"
              class="btn btn-sm sm:btn-md"
              :class="
                imageFormat === 'png'
                  ? 'btn-primary'
                  : 'btn-ghost border border-app-strong'
              "
              :disabled="downloading"
              @click="imageFormat = 'png'"
            >
              PNG
            </button>
            <button
              type="button"
              class="btn btn-sm sm:btn-md"
              :class="
                imageFormat === 'jpg'
                  ? 'btn-primary'
                  : 'btn-ghost border border-app-strong'
              "
              :disabled="downloading"
              @click="imageFormat = 'jpg'"
            >
              JPG
            </button>
          </div>
          <p
            v-if="imageFormat !== 'webp'"
            class="mt-2 text-[11px] text-base-content/50"
          >
            通过 Canvas 转码 · 透明背景会变成白底（JPG）
          </p>
        </div>

        <div class="grid gap-2 text-sm sm:grid-cols-2">
          <div
            class="rounded-lg border border-app bg-base-200/40 px-3 py-2"
          >
            <span class="text-base-content/50">当前画质：</span>
            <span>{{ currentQualityLabel }}</span>
          </div>
          <div
            class="rounded-lg border border-app bg-base-200/40 px-3 py-2"
          >
            <span class="text-base-content/50">音频：</span>
            <span>
              {{
                result.audioUrl
                  ? '已获取原声'
                  : result.videoUrl
                    ? '可从视频提取'
                    : '无'
              }}
            </span>
          </div>
        </div>

        <div class="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            class="btn btn-primary flex-1"
            :disabled="downloading || !canDownload"
            @click="startDownload"
          >
            <span
              v-if="downloading"
              class="loading loading-spinner loading-sm"
            />
            {{ downloadButtonText }}
          </button>
        </div>

        <div v-if="downloading" class="space-y-2">
          <div class="flex items-center justify-between text-sm">
            <span class="text-base-content/60">{{ downloadStatus }}</span>
          </div>
          <progress class="progress progress-primary w-full" />
        </div>
      </div>
    </section>

    <!-- 图片预览弹框 -->
    <div
      v-if="previewOpen && currentPreviewImage"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      @click.self="closePreview"
      @keydown.esc="closePreview"
    >
      <div
        class="relative flex max-h-[92vh] w-full max-w-[1100px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral/95 shadow-2xl"
        @click.self.stop
      >
        <!-- 弹框头部：标题 + 关闭 -->
        <div class="flex items-center justify-between border-b border-white/10 bg-base-100/80 px-4 py-3">
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-medium text-base-content">
              第 {{ previewIdx + 1 }} / {{ result?.images?.length || 0 }} 张
              <span v-if="currentPreviewImage.width && currentPreviewImage.height" class="ml-2 text-base-content/50">
                · {{ currentPreviewImage.width }}×{{ currentPreviewImage.height }}
              </span>
              <span v-if="currentPreviewImage.ext" class="ml-2 text-base-content/50">
                · {{ currentPreviewImage.ext.toUpperCase() }}
              </span>
            </div>
          </div>
          <div class="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              class="btn btn-sm btn-ghost"
              @click="prevPreview"
            >◀</button>
            <button
              type="button"
              class="btn btn-sm btn-ghost"
              @click="nextPreview"
            >▶</button>
            <button
              type="button"
              class="btn btn-sm btn-ghost"
              @click="closePreview"
            >✕</button>
          </div>
        </div>

        <!-- 大图区 -->
        <div class="flex-1 overflow-auto bg-black/20 p-3 sm:p-4">
          <img
            :src="currentPreviewImage.proxyUrl"
            :alt="`图片 ${previewIdx + 1}`"
            class="mx-auto max-h-[60vh] max-w-full object-contain"
          />
        </div>

        <!-- 底部：原图地址 + 操作按钮 -->
        <div class="border-t border-white/10 bg-base-100/80 px-4 py-3">
          <div class="mb-2">
            <div class="mb-1 text-[11px] font-medium uppercase tracking-wide text-base-content/40">
              原图地址
            </div>
            <div class="flex items-center gap-2">
              <code
                class="flex-1 min-w-0 truncate rounded-md border border-white/10 bg-black/30 px-2 py-1.5 font-mono text-[11px] text-base-content/70"
                :title="currentPreviewImage.url"
              >
                {{ currentPreviewImage.url }}
              </code>
              <button
                type="button"
                class="btn btn-xs btn-ghost shrink-0 border border-app-strong"
                @click="previewCopyUrl"
              >
                复制
              </button>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              class="btn btn-sm btn-ghost border border-app-strong"
              :disabled="downloading"
              @click="previewSaveAs"
            >
              💾 保存原图
            </button>
            <button
              v-if="previewNeedsConvert('webp')"
              type="button"
              class="btn btn-sm btn-ghost border border-app-strong"
              :disabled="downloading"
              @click="previewSaveAsFormatted('png')"
            >
              🖼️ 下载为 PNG
            </button>
            <button
              v-if="previewNeedsConvert('webp', 'png')"
              type="button"
              class="btn btn-sm btn-ghost border border-app-strong"
              :disabled="downloading"
              @click="previewSaveAsFormatted('jpg')"
            >
              📷 下载为 JPG
            </button>
            <a
              :href="currentPreviewImage.url"
              target="_blank"
              rel="noopener"
              class="btn btn-sm btn-ghost border border-app-strong"
            >
              ↗ 新窗口打开
            </a>
          </div>
          <!-- 弹框内转码/下载状态提示（独立于主页面的 downloadStatus） -->
          <div
            v-if="previewStatus"
            class="mt-2 flex items-center gap-2 text-xs text-base-content/70"
          >
            <span class="h-2 w-2 shrink-0 animate-pulse rounded-full bg-primary" />
            <span>{{ previewStatus }}</span>
          </div>
        </div>
      </div>
    </div>
          </div>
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

<script setup>
import { storeToRefs } from 'pinia';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  tool: true,
  title: '抖音无水印下载',
  icon: 'tiktok',
  group: '抖音类',
  layout: false,
});

/* ———————— 桌面外壳（主题 / 快捷 Dock / 时钟） ———————— */
const { dockTools, nameOf, goTool } = useDockTools();
const themeStore = useThemeStore();
const { isDark } = storeToRefs(themeStore);
const { toggleTheme } = themeStore;

const iconStyle = path => {
  const icon = getTabletToolIcon(path);
  return { '--icon-a': icon.from, '--icon-b': icon.to };
};

const iconSvg = path => getTabletToolIcon(path).svg;

const clock = ref('');
const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
let clockTimer = 0;

const updateClock = () => {
  const now = new Date();
  const pad = value => String(value).padStart(2, '0');
  clock.value = `${now.getMonth() + 1}月${now.getDate()}日 ${weekdays[now.getDay()]} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

/* ———————— 窗口拖拽 / 最大化 / 关闭 ———————— */
const winX = ref(0);
const winY = ref(0);
const maximized = ref(false);
const dragging = ref(false);
const windowRef = ref(null);

let barDrag = null;

const onBarPointerDown = event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  if (maximized.value || window.innerWidth <= 720) return;
  const target = event.target;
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
  event.currentTarget.setPointerCapture(event.pointerId);
};

const onBarPointerMove = event => {
  if (!barDrag || event.pointerId !== barDrag.pointerId) return;
  const dx = event.clientX - barDrag.startX;
  const dy = event.clientY - barDrag.startY;
  const minX = 8 - barDrag.baseLeft;
  const maxX = window.innerWidth - barDrag.width - 8 - barDrag.baseLeft;
  const minY = 40 - barDrag.baseTop;
  const maxY = window.innerHeight - 84 - barDrag.baseTop;
  const clamp = (value, min, max) =>
    Math.min(Math.max(value, Math.min(min, max)), Math.max(min, max));
  winX.value = clamp(barDrag.baseWinX + dx, minX, maxX);
  winY.value = clamp(barDrag.baseWinY + dy, minY, maxY);
};

const onBarPointerUp = event => {
  if (!barDrag || event.pointerId !== barDrag.pointerId) return;
  const bar = event.currentTarget;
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

// 全局键盘：Esc 关闭弹框，←→ 翻图
onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onGlobalKeyDown);
});
onUnmounted(() => {
  window.clearInterval(clockTimer);
  window.removeEventListener('resize', onResize);
  window.removeEventListener('keydown', onGlobalKeyDown);
});
function onGlobalKeyDown(e) {
  if (!previewOpen.value) return;
  if (e.key === 'Escape') { closePreview(); }
  else if (e.key === 'ArrowLeft') { prevPreview(); }
  else if (e.key === 'ArrowRight') { nextPreview(); }
}

const inputText = ref('');
const downloadMode = ref('video');
const imageFormat = ref('webp'); // webp | png | jpg
const loading = ref(false);
const downloading = ref(false);
const errorMessage = ref('');
const downloadStatus = ref('');
const result = ref(null);
const selectedRatio = ref('');

const qualityOptions = computed(() => result.value?.qualities || []);

const selectedQuality = computed(() => {
  const list = qualityOptions.value;
  if (!list.length) return null;
  return (
    list.find(item => item.ratio === selectedRatio.value) || list[0] || null
  );
});

const selectedVideoUrl = computed(() => {
  return (
    selectedQuality.value?.url ||
    result.value?.videoUrl ||
    result.value?.videoUrls?.[0] ||
    ''
  );
});

const currentQualityLabel = computed(() => {
  const q = selectedQuality.value;
  if (!q) return result.value?.videoUrl ? '默认' : '无';
  const sizeText = q.size ? ` · ${formatSize(q.size)}` : '';
  return `${q.label}${sizeText}`;
});

const metaChips = computed(() => {
  if (!result.value) return [];
  const chips = [];
  const { width, height, duration, ratio, images } = result.value;
  if (images?.length) chips.push(`${images.length} 张图`);
  if (width && height) chips.push(`${width}×${height}`);
  if (ratio) chips.push(String(ratio).toUpperCase());
  if (duration) chips.push(formatDuration(duration));
  if (qualityOptions.value.length) {
    chips.push(`${qualityOptions.value.length} 档画质`);
  }
  return chips;
});

const canDownload = computed(() => {
  if (!result.value) return false;
  if (downloadMode.value === 'video') return Boolean(selectedVideoUrl.value);
  if (downloadMode.value === 'image') return Boolean(result.value.images?.length);
  return Boolean(result.value.audioUrl || selectedVideoUrl.value);
});

const downloadButtonText = computed(() => {
  if (downloading.value) return '下载中…';
  if (downloadMode.value === 'audio') return '下载音频';
  if (downloadMode.value === 'image') {
    const count = result.value?.images?.length || 0;
    const label = imageFormat.value === 'webp' ? '原图' : imageFormat.value.toUpperCase();
    return count > 0 ? `下载 ${label}（${count} 张）` : '下载图文';
  }
  const label = selectedQuality.value?.label;
  return label ? `下载 ${label}` : '下载视频';
});

/** 通过代理预览，避免部分 CDN 直链防盗链 */
const previewVideoUrl = computed(() => {
  if (!selectedVideoUrl.value) return '';
  const params = new URLSearchParams({
    url: selectedVideoUrl.value,
    kind: 'video',
    filename: 'preview',
  });
  return `/api/douyin-proxy?${params.toString()}`;
});

const formatSize = bytes => {
  if (bytes == null || !Number.isFinite(bytes) || bytes <= 0) return '体积未知';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDuration = seconds => {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m}:${String(r).padStart(2, '0')}` : `${r}s`;
};

const resetAll = () => {
  inputText.value = '';
  result.value = null;
  selectedRatio.value = '';
  errorMessage.value = '';
  downloadStatus.value = '';
};

const parseShare = async () => {
  errorMessage.value = '';
  result.value = null;
  selectedRatio.value = '';

  if (!inputText.value.trim()) {
    errorMessage.value = '请粘贴抖音分享口令或链接';
    return;
  }

  loading.value = true;
  try {
    const { data, error } = await useFetch('/api/douyin-parse', {
      method: 'POST',
      body: { text: inputText.value.trim() },
    });

    if (error.value) {
      throw new Error(
        error.value.data?.message || error.value.message || '解析失败',
      );
    }
    if (!data.value?.data) {
      throw new Error('无效的解析结果');
    }

    result.value = data.value.data;
    selectedRatio.value = result.value.qualities?.[0]?.ratio || '';

    // 根据解析结果自动选择合适的下载类型
    const hasVideo = Boolean(result.value.videoUrl || result.value.videoUrls?.length);
    const hasImages = Boolean(result.value.images?.length);
    const hasAudio = Boolean(result.value.audioUrl);

    // 图文帖 aweme_type 68/150 或有图片但无视频 → 切到图文
    const isImageOnly = hasImages && !hasVideo;
    const isVideoOnly = hasVideo && !hasImages;

    if (isImageOnly) {
      downloadMode.value = 'image';
    } else if (isVideoOnly) {
      downloadMode.value = 'video';
    }
    // 图文混合（少量 aweme_type 可能同时有 images + video）：保留用户当前选择

    // 如果当前模式下没有可用资源才提示
    if (downloadMode.value === 'video' && !hasVideo) {
      errorMessage.value = hasImages
        ? '该作品是图文，已自动切换到「仅图文」模式'
        : '该作品没有可下载视频';
    }
    if (downloadMode.value === 'audio' && !hasAudio && !hasVideo) {
      errorMessage.value = '该作品没有可下载音频';
    }
    if (downloadMode.value === 'image' && !hasImages) {
      errorMessage.value = hasVideo
        ? '该作品是视频，已自动切换到「仅视频」模式'
        : '该作品没有可下载图片';
    }
  } catch (err) {
    errorMessage.value = err?.message || '解析失败';
  } finally {
    loading.value = false;
  }
};

const safeFilename = name =>
  String(name || 'douyin')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60) || 'douyin';

const fetchAsBlob = async (apiUrl, statusText) => {
  downloadStatus.value = statusText;
  return fetchBlobSilent(apiUrl);
};

/** 静默 fetch blob（不更新全局 downloadStatus，用于 ZIP 打包内部） */
const fetchBlobSilent = async apiUrl => {
  const response = await fetch(apiUrl);
  if (!response.ok) {
    let message = `下载失败（${response.status}）`;
    try {
      const json = await response.json();
      if (json?.message) message = json.message;
      else if (json?.statusMessage) message = json.statusMessage;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  return response.blob();
};

/** 通过代理访问图片，避免 CDN 防盗链 */
const buildImageProxyUrl = (url, kind = 'image') => {
  if (!url) return '';
  const params = new URLSearchParams({ url, kind, filename: 'image' });
  return `/api/douyin-proxy?${params.toString()}`;
};

/** 从 URL 猜图片扩展名 */
const guessImageExt = url => {
  if (!url) return '.jpg';
  const s = String(url).toLowerCase();
  const m1 = s.match(/:\d+:\d+\.(jpe?g|png|webp|gif|bmp|heic|avif|tiff?)/);
  if (m1) return m1[1] === 'jpeg' ? '.jpg' : `.${m1[1]}`;
  const m2 = s.match(/q\d+\.(jpe?g|png|webp|gif|bmp|heic|avif|tiff?)/);
  if (m2) return m2[1] === 'jpeg' ? '.jpg' : `.${m2[1]}`;
  const m3 = s.match(/\.(jpe?g|png|webp|gif|bmp|heic|avif|tiff?)(?:$|[?#])/);
  if (m3) return m3[1] === 'jpeg' ? '.jpg' : `.${m3[1]}`;
  return '.jpg';
};

/**
 * 用 Canvas 把图片 Blob 转成指定格式的新 Blob
 * @param {Blob}  srcBlob   原始图片 Blob
 * @param {'png'|'jpg'} targetFormat  目标格式（webp 不走这里，直接用原 Blob）
 * @returns {Promise<{blob: Blob, ext: string}>}
 */
const blobToCanvasFormat = (srcBlob, targetFormat) => {
  const mime = targetFormat === 'jpg' ? 'image/jpeg' : 'image/png';
  const ext = targetFormat === 'jpg' ? '.jpg' : '.png';
  const quality = targetFormat === 'jpg' ? 0.92 : undefined;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(srcBlob);
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D 上下文不可用');

        // JPG 没有透明通道，填白底避免黑色背景
        if (targetFormat === 'jpg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          outBlob => {
            URL.revokeObjectURL(url);
            if (!outBlob) return reject(new Error('Canvas 转码失败'));
            resolve({ blob: outBlob, ext });
          },
          mime,
          quality,
        );
      } catch (e) {
        URL.revokeObjectURL(url);
        reject(e);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('图片加载失败，无法转码'));
    };
    img.src = url;
  });
};

/** 图片预览弹框状态 */
const previewIdx = ref(-1); // >=0 时打开弹框
const previewOpen = computed(() => previewIdx.value >= 0);
const previewStatus = ref(''); // 弹框内独立状态文本（不污染主页面 downloadStatus）

const currentPreviewImage = computed(() => {
  if (previewIdx.value < 0 || !result.value?.images) return null;
  const img = result.value.images[previewIdx.value];
  if (!img) return null;
  return {
    ...img,
    proxyUrl: buildImageProxyUrl(img.url, 'image'),
    ext: guessImageExt(img.url),
  };
});

const closePreview = () => {
  previewIdx.value = -1;
  previewStatus.value = '';
};
const prevPreview = () => {
  const n = result.value?.images?.length || 0;
  if (!n) return closePreview();
  previewIdx.value = (previewIdx.value - 1 + n) % n;
};
const nextPreview = () => {
  const n = result.value?.images?.length || 0;
  if (!n) return closePreview();
  previewIdx.value = (previewIdx.value + 1) % n;
};
const previewSaveAs = async () => {
  const img = currentPreviewImage.value;
  if (!img) return;
  previewStatus.value = '正在下载原图…';
  try {
    const blob = await fetchBlobSilent(img.proxyUrl);
    const sizeLabel = formatSize(blob.size);
    saveAs(blob, `image_${previewIdx.value + 1}${img.ext}`);
    previewStatus.value = `原图 ${sizeLabel} 已开始下载`;
    setTimeout(() => {
      if (previewStatus.value.startsWith('原图')) previewStatus.value = '';
    }, 1500);
  } catch (e) {
    previewStatus.value = '';
    errorMessage.value = e?.message || '下载失败';
  }
};

/** 预览图的扩展名是否在 srcExts 列表里（用于条件显示"下载为 PNG/JPG"按钮） */
const previewNeedsConvert = (...srcExts) => {
  const ext = (currentPreviewImage.value?.ext || '').toLowerCase();
  return srcExts.some(s => `.${s}` === ext || s === ext);
};

/** 预览弹框内：下载原图并 Canvas 转成 targetFmt（png/jpg）
 *  先 fetch → 转码 → 显示真实大小 → saveAs
 */
const previewSaveAsFormatted = async targetFmt => {
  const img = currentPreviewImage.value;
  if (!img) return;
  previewStatus.value = `正在转码为 ${targetFmt.toUpperCase()}…`;
  try {
    const rawBlob = await fetchBlobSilent(img.proxyUrl);
    const { blob, ext } = await blobToCanvasFormat(rawBlob, targetFmt);
    const sizeLabel = formatSize(blob.size);
    saveAs(blob, `image_${previewIdx.value + 1}${ext}`);
    previewStatus.value = `${targetFmt.toUpperCase()} ${sizeLabel} 已开始下载`;
    setTimeout(() => {
      if (previewStatus.value.startsWith(targetFmt.toUpperCase())) {
        previewStatus.value = '';
      }
    }, 1800);
  } catch (e) {
    previewStatus.value = '';
    errorMessage.value = e?.message || '转码失败';
  }
};
const previewCopyUrl = async () => {
  const img = currentPreviewImage.value;
  if (!img) return;
  try {
    await navigator.clipboard.writeText(img.url);
  } catch {
    // fallback：创建临时 input
    const ta = document.createElement('textarea');
    ta.value = img.url;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
};

/** 点击缩略图：打开弹框预览 */
const openImagePreview = idx => {
  previewIdx.value = idx;
};

const startDownload = async () => {
  if (!result.value || !canDownload.value) return;

  errorMessage.value = '';
  downloading.value = true;

  try {
    const title = safeFilename(result.value.title);
    const author = safeFilename(result.value.author || 'douyin');
    const qualityTag = selectedQuality.value?.label
      ? `_${selectedQuality.value.label}`
      : '';
    const baseName = `${title}_${author}${qualityTag}`.slice(0, 80);

    if (downloadMode.value === 'video') {
      const params = new URLSearchParams({
        url: selectedVideoUrl.value,
        kind: 'video',
        filename: baseName,
      });
      const blob = await fetchAsBlob(
        `/api/douyin-proxy?${params.toString()}`,
        `正在下载 ${selectedQuality.value?.label || ''} 无水印视频…`,
      );
      saveAs(blob, `${baseName}.mp4`);
      return;
    }

    // 图文：打包成 ZIP 下载
    if (downloadMode.value === 'image' && result.value.images?.length) {
      const images = result.value.images;
      const zip = new JSZip();
      const pad = String(images.length).length;
      const fmt = imageFormat.value || 'webp';

      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        const num = String(i + 1).padStart(pad, '0');
        const rawExt = guessImageExt(img.url);

        downloadStatus.value =
          fmt === 'webp'
            ? `正在下载第 ${i + 1}/${images.length} 张图…`
            : `正在下载并转码第 ${i + 1}/${images.length} 张图…`;

        const params = new URLSearchParams({
          url: img.url,
          kind: 'image',
          filename: `image_${num}`,
        });
        const rawBlob = await fetchBlobSilent(
          `/api/douyin-proxy?${params.toString()}`,
        );

        let finalBlob = rawBlob;
        let finalExt = rawExt;

        if (fmt !== 'webp') {
          const { blob, ext } = await blobToCanvasFormat(rawBlob, fmt);
          finalBlob = blob;
          finalExt = ext;
          // 每转完一张即时告知大小
          downloadStatus.value =
            `第 ${i + 1}/${images.length} 张 → ${fmt.toUpperCase()} ${formatSize(blob.size)}`;
        } else {
          downloadStatus.value =
            `第 ${i + 1}/${images.length} 张 → 原图 ${formatSize(rawBlob.size)}`;
        }

        zip.file(`${num}${finalExt}`, finalBlob);
      }

      downloadStatus.value = '正在打包 ZIP…';
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipSuffix = fmt === 'webp' ? '_原图' : `_${fmt.toUpperCase()}`;
      saveAs(zipBlob, `${baseName}${zipSuffix}.zip`);
      return;
    }

    // 音频：优先原声，否则从当前画质视频提取
    if (result.value.audioUrl) {
      const params = new URLSearchParams({
        url: result.value.audioUrl,
        kind: 'audio',
        filename: baseName,
      });
      const blob = await fetchAsBlob(
        `/api/douyin-proxy?${params.toString()}`,
        '正在下载原声音频…',
      );
      saveAs(blob, `${baseName}.mp3`);
      return;
    }

    const params = new URLSearchParams({
      url: selectedVideoUrl.value,
      filename: baseName,
    });
    const blob = await fetchAsBlob(
      `/api/douyin-audio?${params.toString()}`,
      '正在从视频提取音频…',
    );
    saveAs(blob, `${baseName}.mp3`);
  } catch (err) {
    errorMessage.value = err?.message || '下载失败';
  } finally {
    downloading.value = false;
    downloadStatus.value = '';
  }
};
</script>

<style scoped>
/* ———————————— home 风格 CSS 变量 ———————————— */
.dy-download-page {
  --gh-accent: #3b82f6;
  --gh-accent-soft: rgba(59, 130, 246, 0.18);
  --gh-accent-glow: rgba(96, 165, 250, 0.55);

  --gh-glass-bg: rgba(255, 255, 255, 0.035);
  --gh-glass-bg-hover: rgba(255, 255, 255, 0.07);
  --gh-glass-border: rgba(255, 255, 255, 0.09);
  --gh-glass-border-hover: rgba(96, 165, 250, 0.35);
  --gh-glass-inset: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --gh-glass-shadow: 0 10px 40px -18px rgba(0, 0, 0, 0.6),
    0 2px 8px -2px rgba(0, 0, 0, 0.4);
  --gh-glass-shadow-hover: 0 18px 50px -12px rgba(14, 165, 233, 0.25),
    0 4px 14px -2px rgba(0, 0, 0, 0.5);
}

:global(html[data-theme='light']) .dy-download-page {
  --gh-accent: #2563eb;
  --gh-accent-soft: rgba(37, 99, 235, 0.15);
  --gh-accent-glow: rgba(59, 130, 246, 0.35);

  --gh-glass-bg: rgba(255, 255, 255, 0.55);
  --gh-glass-bg-hover: rgba(255, 255, 255, 0.8);
  --gh-glass-border: rgba(37, 99, 235, 0.12);
  --gh-glass-border-hover: rgba(59, 130, 246, 0.4);
  --gh-glass-inset: inset 0 1px 0 rgba(255, 255, 255, 0.9);
  --gh-glass-shadow: 0 8px 32px -16px rgba(30, 64, 175, 0.25),
    0 2px 6px -2px rgba(30, 64, 175, 0.1);
  --gh-glass-shadow-hover: 0 16px 48px -12px rgba(37, 99, 235, 0.22),
    0 4px 12px -2px rgba(30, 64, 175, 0.12);
}

/* ———————————— 页面标题 ———————————— */
.gh-page-header {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 6px;
}

.gh-page-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
  text-align: left;
}

.gh-page-subtitle {
  margin: 0;
  font-size: 12px;
  color: color-mix(in oklab, var(--color-base-content) 50%, transparent);
  text-align: left;
}

/* ———————————— DaisyUI 覆盖：tool-panel → 玻璃态 ———————————— */
.dy-download-page :deep(.tool-panel) {
  border: 1px solid var(--gh-glass-border);
  border-radius: 20px;
  background: var(--gh-glass-bg);
  -webkit-backdrop-filter: blur(14px) saturate(150%);
  backdrop-filter: blur(14px) saturate(150%);
  box-shadow: var(--gh-glass-inset), var(--gh-glass-shadow);
}

.dy-download-page :deep(.tool-panel-foot) {
  border-top: 1px solid var(--gh-glass-border);
}

/* ———————————— DaisyUI btn 统一玻璃态覆盖 ———————————— */
.dy-download-page :deep(.btn) {
  height: 36px;
  min-height: 36px;
  padding: 0 16px;
  border-radius: 10px;
  border-color: var(--gh-glass-border);
  background: var(--gh-glass-bg);
  color: color-mix(in oklab, var(--color-base-content) 78%, transparent);
  font-size: 14px;
  font-weight: 500;
  box-shadow: none !important;
  transition:
    color 0.2s ease,
    background-color 0.2s ease,
    border-color 0.2s ease,
    transform 0.15s ease;
}

.dy-download-page :deep(.btn:hover:not(:disabled)) {
  color: var(--gh-accent);
  background: var(--gh-glass-bg-hover);
  border-color: var(--gh-glass-border-hover);
  transform: translateY(-1px);
}

.dy-download-page :deep(.btn-primary) {
  height: 40px;
  min-height: 40px;
  color: #fff;
  border-color: var(--gh-accent-glow);
  background: var(--gh-accent);
}

.dy-download-page :deep(.btn-primary:hover) {
  color: #fff;
  background: color-mix(in oklab, var(--gh-accent) 88%, #fff);
  border-color: var(--gh-accent-glow);
}

.dy-download-page :deep(.btn-sm) {
  height: 32px;
  min-height: 32px;
  padding: 0 14px;
  font-size: 13px;
}

.dy-download-page :deep(.btn-md) {
  height: 36px;
  min-height: 36px;
  font-size: 14px;
}

.dy-download-page :deep(.btn:disabled) {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none !important;
}

/* 多行按钮（画质选择） */
.dy-download-page :deep(.btn.h-auto) {
  height: auto;
  min-height: 60px;
  padding: 10px 14px;
}

/* ———————————— textarea 玻璃态 ———————————— */
.dy-download-page :deep(.textarea) {
  border: 1px solid var(--gh-glass-border);
  border-radius: 12px;
  background: var(--gh-glass-bg);
  color: var(--color-base-content);
  font-size: 14px;
  line-height: 1.55;
  box-shadow: none;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease;
}

.dy-download-page :deep(.textarea:focus) {
  border-color: var(--gh-glass-border-hover);
  background: var(--gh-glass-bg-hover);
  outline: none;
  box-shadow: 0 0 0 3px var(--gh-accent-soft);
}

/* ———————————— badge 玻璃态 ———————————— */
.dy-download-page :deep(.badge) {
  border: 1px solid var(--gh-glass-border);
  border-radius: 8px;
  background: var(--gh-glass-bg);
  color: color-mix(in oklab, var(--color-base-content) 70%, transparent);
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 500;
}

.dy-download-page :deep(.badge-outline) {
  border-color: var(--gh-glass-border);
  background: transparent;
  color: color-mix(in oklab, var(--color-base-content) 72%, transparent);
}

/* ———————————— 信息卡 ———————————— */
.dy-download-page :deep(.rounded-lg.border-app) {
  border: 1px solid var(--gh-glass-border);
  border-radius: 12px;
  background: var(--gh-glass-bg);
}

/* 预览容器 */
.dy-download-page :deep(.rounded-xl.border-app) {
  border: 1px solid var(--gh-glass-border);
  border-radius: 14px;
  background: color-mix(in oklab, var(--color-base-200) 50%, transparent);
  overflow: hidden;
}

/* ———————————— progress 进度条 ———————————— */
.dy-download-page :deep(.progress) {
  background: var(--gh-glass-bg);
  border-radius: 999px;
  height: 8px;
}

.dy-download-page :deep(.progress::-webkit-progress-bar) {
  background: var(--gh-glass-bg);
  border-radius: 999px;
}

.dy-download-page :deep(.progress::-webkit-progress-value) {
  background: var(--gh-accent);
  border-radius: 999px;
  transition: width 0.25s ease;
}

.dy-download-page :deep(.progress::-moz-progress-bar) {
  background: var(--gh-accent);
  border-radius: 999px;
}

@media (max-width: 640px) {
  .gh-page-title {
    font-size: 18px;
  }
}

/* ———————————— macOS 桌面外壳 ———————————— */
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
  --mac-panel: rgba(0, 0, 0, 0.02);
  --mac-danger: #d70015;
}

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

.desktop {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 20px 24px 100px;
}

.app-window {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(1140px, 100%);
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

.app-window__body {
  display: flex;
  flex: 1;
  min-height: 0;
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
  .dock__item::after {
    transition: none;
  }
}

/* ———————————— macOS 风格覆盖 ———————————— */
.mac-home .dy-download-page {
  --gh-accent: var(--mac-accent) !important;
  --gh-accent-soft: color-mix(in oklab, var(--mac-accent) 22%, transparent) !important;
  --gh-accent-glow: color-mix(in oklab, var(--mac-accent) 55%, transparent) !important;
  --gh-glass-bg: var(--mac-hover) !important;
  --gh-glass-bg-hover: var(--mac-hover-strong) !important;
  --gh-glass-border: var(--mac-hairline) !important;
  --gh-glass-border-hover: color-mix(in oklab, var(--mac-accent) 40%, transparent) !important;
  --gh-glass-inset: inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
  --gh-glass-shadow: none !important;
  --gh-glass-shadow-hover: none !important;
}

.mac-home .dy-content {
  --color-base-content: var(--mac-text);
  --color-primary: var(--mac-accent);

  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  min-height: 0;
  padding: 14px 18px 16px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
}

.mac-home .dy-content > * {
  flex: none;
}

.mac-home .dy-content::-webkit-scrollbar {
  width: 9px;
}

.mac-home .dy-content::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-text) 24%, transparent);
  background-clip: padding-box;
}

.mac-home .gh-page-header {
  flex: none;
  gap: 4px;
  padding: 0;
}

.mac-home .gh-page-title {
  color: var(--mac-text);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.mac-home .gh-page-subtitle {
  color: var(--mac-text-dim);
  font-size: 12px;
}

.mac-home .dy-download-page :deep(.tool-panel) {
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
}

.mac-home .dy-download-page :deep(.tool-panel-foot) {
  border-top-color: var(--mac-hairline);
}

.mac-home .dy-download-page :deep(.btn) {
  height: 30px;
  min-height: 30px;
  padding: 0 12px;
  border: 1px solid var(--mac-border);
  border-radius: 7px;
  background: var(--mac-hover);
  color: var(--mac-text);
  font-size: 12.5px;
  font-weight: 500;
  box-shadow: none !important;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    transform 0.1s ease,
    opacity 0.15s ease;
}

.mac-home .dy-download-page :deep(.btn:hover:not(:disabled):not(.btn-primary)) {
  color: var(--mac-text);
  background: var(--mac-hover-strong);
  border-color: var(--mac-border);
  transform: none;
}

.mac-home .dy-download-page :deep(.btn:active:not(:disabled)) {
  transform: scale(0.97);
}

.mac-home .dy-download-page :deep(.btn:disabled) {
  opacity: 0.38;
  cursor: not-allowed;
  transform: none !important;
}

.mac-home .dy-download-page :deep(.btn-primary) {
  height: 34px;
  min-height: 34px;
  color: #fff;
  border-color: transparent;
  background: var(--mac-accent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24) !important;
}

.mac-home .dy-download-page :deep(.btn-primary:hover) {
  color: #fff;
  background: var(--mac-accent);
  border-color: transparent;
  filter: brightness(1.08);
}

.mac-home .dy-download-page :deep(.btn-ghost) {
  border-color: transparent;
  background: transparent;
}

.mac-home .dy-download-page :deep(.btn-ghost.border) {
  border-color: var(--mac-border);
  background: var(--mac-hover);
}

.mac-home .dy-download-page :deep(.btn-sm) {
  height: 28px;
  min-height: 28px;
  padding: 0 10px;
  font-size: 12px;
}

.mac-home .dy-download-page :deep(.btn-md) {
  height: 32px;
  min-height: 32px;
  font-size: 12.5px;
}

.mac-home .dy-download-page :deep(.btn.h-auto) {
  height: auto !important;
  min-height: 54px;
  padding: 8px 12px;
  flex-direction: column;
  gap: 2px;
}

.mac-home .dy-download-page :deep(.btn-xs) {
  height: 24px;
  min-height: 24px;
  padding: 0 8px;
  font-size: 11.5px;
  border-radius: 6px;
}

.mac-home .dy-download-page :deep(.textarea) {
  border: 1px solid var(--mac-hairline);
  border-radius: 9px;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.55;
  box-shadow: none;
}

.mac-home .dy-download-page :deep(.textarea:focus) {
  border-color: color-mix(in oklab, var(--mac-accent) 70%, transparent);
  background: var(--mac-editor-bg);
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.mac-home .dy-download-page :deep(.badge) {
  border: 1px solid var(--mac-hairline);
  border-radius: 6px;
  background: var(--mac-hover);
  color: var(--mac-text-dim);
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 500;
}

.mac-home .dy-download-page :deep(.badge-outline) {
  border-color: var(--mac-hairline);
  background: transparent;
  color: var(--mac-text-dim);
}

.mac-home .dy-download-page :deep(.rounded-lg.border-app) {
  border: 1px solid var(--mac-hairline);
  border-radius: 9px;
  background: var(--mac-hover);
}

.mac-home .dy-download-page :deep(.rounded-xl.border-app) {
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  background: var(--mac-editor-bg);
}

.mac-home .dy-download-page :deep(.progress) {
  height: 6px;
  border-radius: 999px;
  background: var(--mac-hover-strong);
}

.mac-home .dy-download-page :deep(.progress::-webkit-progress-bar) {
  background: var(--mac-hover-strong);
  border-radius: 999px;
}

.mac-home .dy-download-page :deep(.progress::-webkit-progress-value) {
  background: var(--mac-accent);
  border-radius: 999px;
}

.mac-home .dy-download-page :deep(.progress::-moz-progress-bar) {
  background: var(--mac-accent);
  border-radius: 999px;
}

.mac-home .dy-download-page :deep(.text-error) {
  color: var(--mac-danger) !important;
}
</style>
