<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">抖音 Emoji</span>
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
        aria-label="抖音 Emoji 窗口"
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
            <span class="app-window__icon" :style="iconStyle('/dy-emoji')">
              <span class="app-window__glyph" v-html="iconSvg('/dy-emoji')" aria-hidden="true" />
            </span>
            <span>抖音 Emoji</span>
          </div>

          <div class="app-window__meta" data-no-drag>
            <span>粘贴评论区 HTML 或图片链接，提取后打包下载</span>
          </div>
        </div>

        <!-- 窗口主体 -->
        <div class="app-window__body">
          <div class="dy-emoji-page dy-content">
    <header class="gh-page-header">
      <h1 class="gh-page-title">抖音表情包提取</h1>
      <p class="gh-page-subtitle">
        粘贴评论区 HTML 或图片链接，提取后打包下载
      </p>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          @click="showTutorial = true"
        >
          使用教程
        </button>
        <a
          v-for="link in convertLinks"
          :key="link.href"
          class="btn btn-ghost btn-sm"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ link.label }}
        </a>
      </div>
    </header>

    <section class="overflow-hidden rounded-2xl tool-panel">
      <!-- Tab 切换条 -->
      <div class="gh-tabs px-4 pt-4 sm:px-5 sm:pt-5">
        <button
          type="button"
          class="gh-tab"
          :class="{ 'gh-tab--active': activeTab === 'parse' }"
          @click="activeTab = 'parse'"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          评论区粘贴
        </button>
        <button
          type="button"
          class="gh-tab"
          :class="{ 'gh-tab--active': activeTab === 'video' }"
          @click="activeTab = 'video'"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          视频跳转
        </button>
      </div>

      <!-- Tab 1：粘贴 HTML / 图片链接解析 -->
      <div v-show="activeTab === 'parse'" class="space-y-4 p-4 sm:p-5">
        <div>
          <div class="mb-1 flex items-center justify-between gap-2">
            <label
              for="emoji-input"
              class="text-sm font-medium text-base-content"
            >
              粘贴评论区 HTML 或图片链接
            </label>
            <span class="text-xs text-base-content/45">
              {{ imageUrls.length }} 张
            </span>
          </div>
          <textarea
            id="emoji-input"
            v-model="inputText"
            class="textarea textarea-bordered w-full min-h-[180px]"
            placeholder="粘贴包含图片链接的文本，或抖音评论区 HTML"
            @keydown.ctrl.enter="handleParse"
            @keydown.meta.enter="handleParse"
          />
        </div>

        <div class="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            class="btn btn-primary flex-1"
            :disabled="!inputText.trim()"
            @click="handleParse"
          >
            解析图片
          </button>
          <button
            type="button"
            class="btn btn-secondary sm:min-w-[9rem]"
            :disabled="!imageUrls.length || downloading"
            @click="handleDownloadAll"
          >
            <span
              v-if="downloading"
              class="loading loading-spinner loading-sm"
            />
            {{ downloading ? `打包中 ${progress}%` : '打包下载' }}
          </button>
          <button
            type="button"
            class="btn btn-ghost border border-app-strong sm:w-24"
            :disabled="downloading || (!inputText && !imageUrls.length)"
            @click="resetAll"
          >
            清空
          </button>
        </div>

        <p
          v-if="errorMessage"
          class="rounded-xl border border-error/30 bg-error/10 px-3 py-2.5 text-sm text-error"
        >
          {{ errorMessage }}
        </p>
      </div>

      <!-- Tab 2：视频号跳转评论区 -->
      <div v-show="activeTab === 'video'" class="space-y-3 p-4 sm:p-5">
        <textarea
          v-model="videoId"
          rows="3"
          placeholder="粘贴抖音分享口令、短链或视频号"
          class="textarea textarea-bordered w-full min-h-[4.5rem] leading-relaxed"
          @keydown.ctrl.enter="goToVideo"
          @keydown.meta.enter="goToVideo"
        />
        <button
          type="button"
          class="btn btn-primary w-full"
          :disabled="!videoId.trim() || jumpingVideo"
          @click="goToVideo"
        >
          <span
            v-if="jumpingVideo"
            class="loading loading-spinner loading-sm"
          />
          {{ jumpingVideo ? '解析中…' : '跳转抖音视频' }}
        </button>
        <p
          v-if="jumpError"
          class="rounded-xl border border-error/30 bg-error/10 px-3 py-2.5 text-sm text-error text-center"
        >
          {{ jumpError }}
        </p>
        <p v-else class="text-center text-xs text-base-content/50">
          分享口令、v.douyin.com 短链、视频页链接均可
        </p>
      </div>
    </section>

    <section
      v-if="imageUrls.length"
      class="mt-4 overflow-hidden rounded-2xl tool-panel"
    >
      <div
        class="flex items-center justify-between gap-2 tool-panel-head px-4 py-3"
      >
        <h3 class="text-sm font-semibold text-base-content">提取的图片</h3>
        <span class="text-xs text-base-content/45">
          共 {{ imageUrls.length }} 张 · 点击图片可操作
        </span>
      </div>
      <div class="flex max-h-[520px] flex-wrap content-start gap-3 overflow-auto p-4">
        <div
          v-for="(url, index) in imageUrls"
          :key="`${url}-${index}`"
          class="group relative cursor-pointer"
          @click="handleRightClick($event, url)"
        >
          <img
            :src="url"
            :alt="`表情 ${index + 1}`"
            class="h-[100px] w-[100px] rounded-lg border-2 border-transparent object-cover transition hover:border-primary hover:shadow-lg"
            loading="lazy"
            referrerpolicy="no-referrer"
            crossorigin="anonymous"
            @error="handleImageError($event)"
          />
          <span
            v-if="isAnimatedWebp(url)"
            class="absolute bottom-1 right-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-content shadow"
          >
            动
          </span>
          <span
            v-else-if="isStaticWebp(url)"
            class="absolute bottom-1 right-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-content shadow"
          >
            图
          </span>
        </div>
      </div>
    </section>

    <Teleport to="body">
      <div
        v-if="showContextMenu"
        class="emoji-ctx fixed z-[80] w-[232px] overflow-hidden rounded-xl border border-app-strong shadow-2xl"
        :style="{ left: `${menuX}px`, top: `${menuY}px` }"
        @mousedown.stop
        @click.stop
      >
        <div class="flex items-center gap-2.5 px-3 py-2.5">
          <img
            :src="currentDownloadUrl"
            alt=""
            class="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-white/10"
            referrerpolicy="no-referrer"
            crossorigin="anonymous"
          />
          <div class="min-w-0 flex-1">
            <p class="truncate text-[13px] font-medium text-base-content">
              {{ filenameFromUrl(currentDownloadUrl, 0) }}
            </p>
            <p class="mt-0.5 text-[11px] text-base-content/45">
              {{ imageKindLabel }}
            </p>
          </div>
        </div>
        <div class="mx-2 h-px bg-white/8"></div>
        <div class="p-1.5">
          <button
            v-if="!isAnimatedWebp(currentDownloadUrl)"
            type="button"
            class="emoji-ctx-item"
            @click="downloadSingleImage"
          >
            <span class="emoji-ctx-icon">
              <svg
                class="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0118 9.414V19a2 2 0 01-2 2z"
                />
              </svg>
            </span>
            {{ isStaticWebp(currentDownloadUrl) ? '下载为 JPG' : '下载图片' }}
          </button>
          <button type="button" class="emoji-ctx-item" @click="openOriginalImage">
            <span class="emoji-ctx-icon">
              <svg
                class="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            </span>
            打开图片
          </button>
          <button type="button" class="emoji-ctx-item" @click="copyImageUrl">
            <span class="emoji-ctx-icon">
              <svg
                v-if="!urlCopied"
                class="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <svg
                v-else
                class="h-4 w-4 text-success"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </span>
            <span :class="{ 'text-success': urlCopied }">
              {{ urlCopied ? '已复制地址' : '复制图片地址' }}
            </span>
          </button>
        </div>
      </div>
    </Teleport>

    <Model :show="showTutorial" @close="showTutorial = false">
      <img
        src="/tutorial.png"
        alt="使用教程"
        class="mx-auto max-h-[80vh] rounded-lg"
      />
    </Model>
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

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { convertWebpToJpgAndDownload, copyToClipboard } from './utils';
import domText from './dom';
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  tool: true,
  title: '抖音emoji',
  icon: 'tiktok',
  group: '抖音类',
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

const STORAGE_KEY = 'cached-emoji-input';
const VIDEO_ID_STORAGE_KEY = 'cached-video-id';
const FAIL_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="#3f3f46" width="100" height="100"/><text x="50" y="54" text-anchor="middle" fill="#a1a1aa" font-size="12">加载失败</text></svg>`,
  );

const convertLinks = [
  {
    href: 'https://www.iloveimg.com/zh-cn/convert-to-jpg/webp-to-jpg',
    label: 'WebP → JPG',
  },
  {
    href: 'https://imagetostl.com/cn/convert/file/webp/to/gif',
    label: 'WebP → GIF',
  },
  {
    href: 'https://www.freeconvert.com/zh/webp-to-gif',
    label: 'FreeConvert',
  },
  {
    href: 'https://www.aconvert.com/cn/image/webp-to-gif/',
    label: '可贴 URL 转 GIF',
  },
] as const;

const IMG_TAG_RE = /<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
const DIRECT_URL_RE =
  /https?:\/\/[^\s"'<>]+?\.(?:jpe?g|png|gif|awebp|webp)(?:\?[^\s"'<>]*)?/gi;

const inputText = ref(domText);
const imageUrls = ref<string[]>([]);
const showTutorial = ref(false);
const videoId = ref('7582872812784798995');
const showContextMenu = ref(false);
const menuX = ref(0);
const menuY = ref(0);
const currentDownloadUrl = ref('');
const downloading = ref(false);
const progress = ref(0);
const errorMessage = ref('');
const jumpError = ref('');
const jumpingVideo = ref(false);
const urlCopied = ref(false);
type TabKey = 'parse' | 'video';
const activeTab = ref<TabKey>('parse');
let persistTimer: ReturnType<typeof setTimeout> | undefined;
let copyResetTimer: ReturnType<typeof setTimeout> | undefined;

const imageKindLabel = computed(() => {
  if (isAnimatedWebp(currentDownloadUrl.value)) return '动态表情';
  if (isStaticWebp(currentDownloadUrl.value)) return '静态 WebP';
  return '图片';
});

function isAnimatedWebp(url: string) {
  return /\.awebp(\?|$)/i.test(url);
}

function isStaticWebp(url: string) {
  return /\.webp(\?|$)/i.test(url) && !isAnimatedWebp(url);
}

function decodeHtmlUrl(raw: string) {
  return raw
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function extractImageUrls(text: string) {
  const found: string[] = [];
  const seen = new Set<string>();
  const push = (raw: string) => {
    const url = decodeHtmlUrl(raw);
    if (!url || seen.has(url)) return;
    seen.add(url);
    found.push(url);
  };

  for (const match of text.matchAll(IMG_TAG_RE)) {
    if (match[1]) push(match[1]);
  }
  for (const match of text.matchAll(DIRECT_URL_RE)) {
    push(match[0]);
  }
  return found;
}

function filenameFromUrl(url: string, index: number) {
  try {
    const last = new URL(url).pathname.split('/').pop() || '';
    const base = (last.split('~')[0] || last).replace(
      /\.(?:awebp|webp|jpe?g|png|gif)$/i,
      '',
    );
    return base || `image_${index + 1}`;
  } catch {
    return `image_${index + 1}`;
  }
}

function persistInput(value: string) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* ignore quota */
  }
}

function handleParse() {
  errorMessage.value = '';
  const text = inputText.value.trim();
  if (!text) {
    imageUrls.value = [];
    return;
  }

  persistInput(inputText.value);
  imageUrls.value = extractImageUrls(text);
  if (!imageUrls.value.length) {
    errorMessage.value = '未找到图片链接，请检查粘贴内容';
  }
}

function resetAll() {
  inputText.value = '';
  imageUrls.value = [];
  errorMessage.value = '';
  persistInput('');
}

function extractVideoId(raw: string) {
  const text = raw.trim();
  const fromPath = text.match(/\/(?:video|note|share\/video)\/(\d+)/);
  if (fromPath?.[1]) return fromPath[1];
  if (/^\d{15,}$/.test(text)) return text;
  const digits = text.match(/(?:^|[^\d])(\d{15,})(?:[^\d]|$)/);
  return digits?.[1] || '';
}

function hasShareShortLink(raw: string) {
  return /https?:\/\/v\.douyin\.com\/[-\w]+/i.test(raw);
}

async function resolveShareVideoId(text: string) {
  const data = await $fetch<{ data?: { awemeId?: string } }>(
    '/api/douyin-parse',
    {
      method: 'POST',
      body: { text },
    },
  );
  const id = String(data?.data?.awemeId || '').trim();
  if (!id) throw new Error('未能解析出视频号');
  return id;
}

async function goToVideo() {
  const raw = videoId.value.trim();
  if (!raw || jumpingVideo.value) return;

  jumpError.value = '';
  let id = extractVideoId(raw);

  if (!id && hasShareShortLink(raw)) {
    jumpingVideo.value = true;
    try {
      id = await resolveShareVideoId(raw);
    } catch (err: any) {
      jumpError.value = err?.data?.message || err?.message || '分享口令解析失败';
      jumpingVideo.value = false;
      return;
    }
    jumpingVideo.value = false;
  }

  if (!id) {
    jumpError.value = '请粘贴分享口令、短链或视频号';
    return;
  }

  videoId.value = id;
  window.open(`https://www.douyin.com/video/${id}`, '_blank');
}

function handleImageError(event: Event) {
  const img = event.target as HTMLImageElement;
  img.src = FAIL_PLACEHOLDER;
}

async function mapPool<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>,
) {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => run()),
  );
  return results;
}

async function handleDownloadAll() {
  if (!imageUrls.value.length) return;
  downloading.value = true;
  progress.value = 0;
  errorMessage.value = '';

  const zip = new JSZip();
  const total = imageUrls.value.length;
  let done = 0;

  await mapPool(imageUrls.value, 6, async (url, i) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(String(response.status));
      const blob = await response.blob();
      const mimeExt = (blob.type.split('/')[1] || '').split(';')[0];
      const ext =
        mimeExt ||
        (isAnimatedWebp(url) ? 'webp' : url.match(/\.(\w+)(?:\?|$)/)?.[1]) ||
        'png';
      zip.file(`${filenameFromUrl(url, i)}.${ext}`, blob);
    } catch (error) {
      console.error('下载图片失败:', url, error);
    } finally {
      done += 1;
      progress.value = Math.round((done / total) * 100);
    }
  });

  try {
    if (!Object.keys(zip.files).length) {
      throw new Error('没有成功下载到任何图片');
    }
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'douyin-emoji.zip');
  } catch (error: any) {
    errorMessage.value = error?.message || '生成压缩包失败';
  } finally {
    downloading.value = false;
    progress.value = 0;
  }
}

function closeContextMenu() {
  showContextMenu.value = false;
  urlCopied.value = false;
  if (copyResetTimer) clearTimeout(copyResetTimer);
  document.removeEventListener('click', closeContextMenu);
  window.removeEventListener('scroll', closeContextMenu, true);
  window.removeEventListener('keydown', onMenuKeydown);
}

function onMenuKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeContextMenu();
}

function handleRightClick(event: MouseEvent, url: string) {
  // 先清掉上一次打开时注册的 document 监听，防止点击新卡片时 click 冒泡把菜单关掉
  closeContextMenu();
  currentDownloadUrl.value = url;
  urlCopied.value = false;
  const pad = 10;
  const menuW = 232;
  const menuH = 220;
  menuX.value = Math.min(
    window.innerWidth - menuW - pad,
    Math.max(pad, event.clientX),
  );
  menuY.value = Math.min(
    window.innerHeight - menuH - pad,
    Math.max(pad, event.clientY),
  );
  showContextMenu.value = true;
  setTimeout(() => {
    document.addEventListener('click', closeContextMenu);
    window.addEventListener('scroll', closeContextMenu, true);
    window.addEventListener('keydown', onMenuKeydown);
  }, 0);
}

function openOriginalImage() {
  if (currentDownloadUrl.value) {
    window.open(currentDownloadUrl.value, '_blank');
  }
  closeContextMenu();
}

async function copyImageUrl() {
  if (!currentDownloadUrl.value) return;
  try {
    await copyToClipboard(currentDownloadUrl.value);
    urlCopied.value = true;
    if (copyResetTimer) clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      urlCopied.value = false;
    }, 1600);
  } catch {
    errorMessage.value = '复制失败，请手动复制';
    closeContextMenu();
  }
}

async function downloadSingleImage() {
  const url = currentDownloadUrl.value;
  if (!url) return;

  if (isStaticWebp(url)) {
    convertWebpToJpgAndDownload(url, `${filenameFromUrl(url, 0)}.jpg`);
    closeContextMenu();
    return;
  }

  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const mimeExt = (blob.type.split('/')[1] || '').split(';')[0] || 'png';
    saveAs(blob, `${filenameFromUrl(url, 0)}.${mimeExt}`);
  } catch (error) {
    console.error('下载失败:', error);
    errorMessage.value = '单图下载失败，请尝试查看原图后另存';
  } finally {
    closeContextMenu();
  }
}

watch(videoId, newValue => {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(VIDEO_ID_STORAGE_KEY, newValue);
  } catch {
    /* ignore */
  }
});

watch(inputText, value => {
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => persistInput(value), 400);
});

onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);
  if (typeof localStorage === 'undefined') return;
  try {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) inputText.value = cached;
    const cachedVideoId = localStorage.getItem(VIDEO_ID_STORAGE_KEY);
    if (cachedVideoId) videoId.value = cachedVideoId;
  } catch {
    /* ignore */
  }
});

onUnmounted(() => {
  window.clearInterval(clockTimer);
  window.removeEventListener('resize', onResize);
  if (persistTimer) clearTimeout(persistTimer);
  if (copyResetTimer) clearTimeout(copyResetTimer);
  closeContextMenu();
});
</script>

<style scoped>
/* ———————————— home 风格 CSS 变量 ———————————— */
.dy-emoji-page {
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

:global(html[data-theme='light']) .dy-emoji-page {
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
.dy-emoji-page :deep(.tool-panel) {
  border: 1px solid var(--gh-glass-border);
  border-radius: 20px;
  background: var(--gh-glass-bg);
  -webkit-backdrop-filter: blur(14px) saturate(150%);
  backdrop-filter: blur(14px) saturate(150%);
  box-shadow: var(--gh-glass-inset), var(--gh-glass-shadow);
}

/* panel 内分隔线 */
.dy-emoji-page :deep(.tool-panel-head) {
  border-bottom: 1px solid var(--gh-glass-border);
}

/* ———————————— DaisyUI btn 统一玻璃态覆盖 ———————————— */
.dy-emoji-page :deep(.btn) {
  height: 36px;
  min-height: 36px;
  padding: 0 16px;
  border-radius: 10px;
  border-color: var(--gh-glass-border);
  background: var(--gh-glass-bg);
  color: color-mix(in oklab, var(--color-base-content) 78%, transparent);
  font-size: 13px;
  font-weight: 500;
  box-shadow: none !important;
  transition:
    color 0.2s ease,
    background-color 0.2s ease,
    border-color 0.2s ease,
    transform 0.15s ease;
}

.dy-emoji-page :deep(.btn:hover:not(:disabled)) {
  color: var(--gh-accent);
  background: var(--gh-glass-bg-hover);
  border-color: var(--gh-glass-border-hover);
  transform: translateY(-1px);
}

.dy-emoji-page :deep(.btn-primary) {
  color: #fff;
  border-color: var(--gh-accent-glow);
  background: var(--gh-accent);
}

.dy-emoji-page :deep(.btn-primary:hover) {
  color: #fff;
  background: color-mix(in oklab, var(--gh-accent) 88%, #fff);
  border-color: var(--gh-accent-glow);
}

.dy-emoji-page :deep(.btn-secondary) {
  color: var(--gh-accent);
  border-color: var(--gh-glass-border-hover);
  background: var(--gh-glass-bg);
}

.dy-emoji-page :deep(.btn-secondary:hover) {
  color: var(--gh-accent);
  background: var(--gh-glass-bg-hover);
  border-color: var(--gh-accent-glow);
}

.dy-emoji-page :deep(.btn-accent) {
  color: #fff;
  border-color: var(--gh-accent-glow);
  background: var(--gh-accent);
}

.dy-emoji-page :deep(.btn-accent:hover) {
  color: #fff;
  background: color-mix(in oklab, var(--gh-accent) 88%, #fff);
}

.dy-emoji-page :deep(.btn-sm) {
  height: 30px;
  min-height: 30px;
  padding: 0 14px;
  font-size: 13px;
}

.dy-emoji-page :deep(.btn:disabled) {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none !important;
}

/* ———————————— textarea 玻璃态 ———————————— */
.dy-emoji-page :deep(.textarea) {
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

.dy-emoji-page :deep(.textarea:focus) {
  border-color: var(--gh-glass-border-hover);
  background: var(--gh-glass-bg-hover);
  outline: none;
  box-shadow: 0 0 0 3px var(--gh-accent-soft);
}

/* ———————————— 图片网格卡片 ———————————— */
.dy-emoji-page :deep(.group.relative) {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--gh-glass-border);
  border-radius: 14px;
  background: var(--gh-glass-bg);
  box-shadow: var(--gh-glass-inset);
  transition:
    background 0.25s ease,
    border-color 0.25s ease,
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

/* 顶部高光线 */
.dy-emoji-page :deep(.group.relative::before) {
  content: '';
  position: absolute;
  top: 0;
  left: 12%;
  right: 12%;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.25),
    transparent
  );
  pointer-events: none;
  z-index: 1;
}

.dy-emoji-page :deep(.group.relative:hover) {
  background: var(--gh-glass-bg-hover);
  border-color: var(--gh-glass-border-hover);
  transform: translateY(-3px);
  box-shadow: var(--gh-glass-shadow-hover);
}

.dy-emoji-page :deep(.group.relative img) {
  border: none !important;
  border-radius: 14px;
  transition: transform 0.25s ease;
}

.dy-emoji-page :deep(.group.relative img:hover) {
  transform: scale(1.02);
  box-shadow: none !important;
}

/* ———————————— 右键菜单 ———————————— */
.emoji-ctx {
  background: color-mix(in oklab, var(--color-base-100) 92%, transparent);
  border: 1px solid var(--gh-glass-border);
  backdrop-filter: blur(16px);
  box-shadow:
    0 0 0 1px color-mix(in oklab, var(--color-base-content) 6%, transparent) inset,
    0 18px 40px -16px rgb(0 0 0 / 0.55);
  animation: emoji-ctx-in 0.14s ease-out;
}

.emoji-ctx-item {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.625rem;
  border-radius: 0.5rem;
  padding: 0.5rem 0.625rem;
  text-align: left;
  font-size: 13px;
  color: var(--color-base-content);
  transition: background-color 0.12s ease;
}

.emoji-ctx-item:hover {
  background: color-mix(in oklab, var(--gh-accent) 12%, transparent);
  color: var(--gh-accent);
}

.emoji-ctx-icon {
  display: inline-flex;
  height: 1.75rem;
  width: 1.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.45rem;
  background: color-mix(in oklab, var(--color-base-content) 8%, transparent);
  color: color-mix(in oklab, var(--color-base-content) 78%, transparent);
}

@keyframes emoji-ctx-in {
  from {
    opacity: 0;
    transform: translateY(4px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (max-width: 640px) {
  .gh-page-title {
    font-size: 18px;
  }
}

/* ———————————— Tab 切换条（玻璃态胶囊） ———————————— */
.gh-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
  background: color-mix(in oklab, var(--gh-glass-bg-hover) 85%, transparent);
  border: 1px solid var(--gh-glass-border);
}

.gh-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: color-mix(in oklab, var(--color-base-content) 60%, transparent);
  font-size: 13px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition:
    color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;
}

.gh-tab:hover {
  color: var(--gh-accent);
  background: color-mix(in oklab, var(--gh-glass-bg-hover) 90%, transparent);
}

.gh-tab--active {
  color: var(--gh-accent);
  background: color-mix(in oklab, var(--gh-accent) 14%, transparent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 1px 3px rgba(59, 130, 246, 0.18);
}

:global(html[data-theme='light']) .gh-tab--active {
  background: color-mix(in oklab, var(--gh-accent) 10%, transparent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    0 1px 3px rgba(37, 99, 235, 0.12);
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
  --mac-seg-active: rgba(255, 255, 255, 0.18);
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
  --mac-seg-active: #ffffff;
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
.mac-home .dy-emoji-page {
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

.mac-home .dy-emoji-page :deep(.tool-panel) {
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
}

.mac-home .dy-emoji-page :deep(.tool-panel-head) {
  border-bottom-color: var(--mac-hairline);
}

.mac-home .dy-emoji-page :deep(.btn) {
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

.mac-home .dy-emoji-page :deep(.btn:hover:not(:disabled)) {
  color: var(--mac-text);
  background: var(--mac-hover-strong);
  border-color: var(--mac-border);
  transform: none;
}

.mac-home .dy-emoji-page :deep(.btn:active:not(:disabled)) {
  transform: scale(0.97);
}

.mac-home .dy-emoji-page :deep(.btn-primary),
.mac-home .dy-emoji-page :deep(.btn-accent) {
  color: #fff;
  border-color: transparent;
  background: var(--mac-accent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24) !important;
}

.mac-home .dy-emoji-page :deep(.btn-primary:hover),
.mac-home .dy-emoji-page :deep(.btn-accent:hover) {
  color: #fff;
  background: var(--mac-accent);
  border-color: transparent;
  filter: brightness(1.08);
}

.mac-home .dy-emoji-page :deep(.btn-secondary) {
  color: var(--mac-text);
  border-color: var(--mac-border);
  background: var(--mac-hover);
}

.mac-home .dy-emoji-page :deep(.btn-secondary:hover) {
  color: var(--mac-text);
  background: var(--mac-hover-strong);
  border-color: var(--mac-border);
}

.mac-home .dy-emoji-page :deep(.btn-sm) {
  height: 28px;
  min-height: 28px;
  padding: 0 10px;
  font-size: 12px;
}

.mac-home .dy-emoji-page :deep(.btn-xs) {
  height: 24px;
  min-height: 24px;
  padding: 0 8px;
  font-size: 11.5px;
  border-radius: 6px;
}

.mac-home .dy-emoji-page :deep(.textarea) {
  border: 1px solid var(--mac-hairline);
  border-radius: 9px;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
  font-family: var(--mac-mono);
  font-size: 12.5px;
  line-height: 1.55;
  box-shadow: none;
}

.mac-home .dy-emoji-page :deep(.textarea:focus) {
  border-color: color-mix(in oklab, var(--mac-accent) 70%, transparent);
  background: var(--mac-editor-bg);
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.mac-home .dy-emoji-page :deep(.input),
.mac-home .dy-emoji-page :deep(.select) {
  border: 1px solid var(--mac-hairline);
  border-radius: 7px;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
  font-size: 12px;
  box-shadow: none;
  outline: none;
}

.mac-home .dy-emoji-page :deep(.input:focus),
.mac-home .dy-emoji-page :deep(.select:focus) {
  border-color: color-mix(in oklab, var(--mac-accent) 70%, transparent);
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.mac-home .dy-emoji-page :deep(.group.relative) {
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  background: var(--mac-hover);
  box-shadow: none;
}

.mac-home .dy-emoji-page :deep(.group.relative::before) {
  display: none;
}

.mac-home .dy-emoji-page :deep(.group.relative:hover) {
  background: var(--mac-hover-strong);
  border-color: color-mix(in oklab, var(--mac-accent) 40%, transparent);
  transform: translateY(-2px);
  box-shadow: none;
}

.mac-home .dy-emoji-page :deep(.group.relative img) {
  border-radius: 10px;
}

.mac-home .gh-tabs {
  padding: 3px;
  border: 1px solid var(--mac-border);
  border-radius: 10px;
  background: var(--mac-hover);
}

.mac-home .gh-tab {
  padding: 6px 14px;
  border-radius: 8px;
  color: var(--mac-text-dim);
}

.mac-home .gh-tab:hover {
  color: var(--mac-text);
  background: var(--mac-hover-strong);
}

.mac-home .gh-tab--active {
  color: var(--mac-text);
  font-weight: 600;
  background: var(--mac-seg-active);
  box-shadow:
    0 1px 4px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
}

:global(html[data-theme='light'] .mac-home) .gh-tab--active {
  box-shadow:
    0 1px 4px rgba(0, 0, 0, 0.12),
    0 0 0 0.5px rgba(0, 0, 0, 0.04);
}

.mac-home .dy-emoji-page :deep(.text-error) {
  color: var(--mac-danger) !important;
}

.mac-home .dy-emoji-page :deep(.text-success) {
  color: #30d158 !important;
}

/* 右键菜单（teleport 到 body） */
.emoji-ctx {
  border: 1px solid rgba(255, 255, 255, 0.16) !important;
  background: rgba(30, 30, 38, 0.94) !important;
  color: #fff !important;
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  backdrop-filter: blur(20px) saturate(160%);
  box-shadow: 0 16px 40px -14px rgba(0, 0, 0, 0.55) !important;
}

.emoji-ctx-item {
  color: inherit !important;
}

.emoji-ctx-item:hover {
  background: rgba(255, 255, 255, 0.08) !important;
  color: #fff !important;
}

.emoji-ctx-icon {
  background: rgba(255, 255, 255, 0.1) !important;
  color: inherit !important;
}

:global(html[data-theme='light']) .emoji-ctx {
  border-color: rgba(0, 0, 0, 0.1) !important;
  background: rgba(250, 250, 252, 0.97) !important;
  color: #1d1d1f !important;
}

:global(html[data-theme='light']) .emoji-ctx-item:hover {
  background: rgba(0, 0, 0, 0.055) !important;
  color: #1d1d1f !important;
}

:global(html[data-theme='light']) .emoji-ctx-icon {
  background: rgba(0, 0, 0, 0.06) !important;
}
</style>
