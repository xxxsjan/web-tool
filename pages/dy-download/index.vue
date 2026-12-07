<template>
  <div class="dy-download-page mx-auto w-full max-w-[980px] px-3 pb-12 sm:px-4">
    <header class="gh-page-header mb-5 sm:mb-6">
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
</template>

<script setup>
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

definePageMeta({
  tool: true,
  title: '抖音无水印下载',
  icon: 'tiktok',
  group: '抖音类',
});

// 全局键盘：Esc 关闭弹框，←→ 翻图
onMounted(() => {
  window.addEventListener('keydown', onGlobalKeyDown);
});
onUnmounted(() => {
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
</style>
