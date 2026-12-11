<template>
  <div class="dy-emoji-page mx-auto w-full max-w-[980px] px-3 pb-12 sm:px-4">
    <header class="gh-page-header mb-5 sm:mb-6">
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
</template>

<script setup lang="ts">
definePageMeta({
  tool: true,
  title: '抖音emoji',
  icon: 'tiktok',
  group: '抖音类',
});

import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { convertWebpToJpgAndDownload, copyToClipboard } from './utils';
import domText from './dom';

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
</style>
