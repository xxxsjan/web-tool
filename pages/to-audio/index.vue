<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">视频转音频</span>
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
        aria-label="视频转音频窗口"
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
              title="重选文件"
              aria-label="重选文件"
              @click="removeFile"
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
            <span class="app-window__icon" :style="iconStyle('/to-audio')">
              <span class="app-window__glyph" v-html="iconSvg('/to-audio')" aria-hidden="true" />
            </span>
            <span>视频转音频</span>
          </div>

          <div class="app-window__meta" data-no-drag>
            <span>上传视频 → 选择格式 → 提取音频下载</span>
          </div>
        </div>

        <!-- 窗口主体 -->
        <div class="audio-body">
          <div class="audio-content">
            <div class="page-head">
              <h1 class="page-title">视频转音频</h1>
              <p class="page-subtitle">上传视频 → 选择格式 → 提取音频下载</p>
            </div>

            <section class="panel">
              <!-- 上传区 -->
              <div
                class="dropzone"
                :class="{
                  'dropzone--active': isDragging,
                  'dropzone--filled': selectedFile,
                }"
                @click="triggerFileInput"
                @dragenter.prevent="onDragEnter"
                @dragover.prevent="onDragOver"
                @dragleave.prevent="onDragLeave"
                @drop.prevent="onDrop"
              >
                <input
                  ref="fileInput"
                  type="file"
                  accept="video/*,.mp4,.avi,.mkv,.mov,.webm,.flv,.wmv,.m4v"
                  class="hidden-input"
                  @change="handleFileSelect"
                />

                <!-- 已选文件 -->
                <div
                  v-if="selectedFile"
                  class="file-chip"
                  @click.stop
                >
                  <svg
                    class="file-chip__icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="1.6"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z"
                    />
                  </svg>
                  <div class="file-chip__info">
                    <p class="file-chip__name">{{ selectedFile.name }}</p>
                    <p class="file-chip__size">{{ formatBytes(selectedFile.size) }}</p>
                  </div>
                  <button
                    type="button"
                    class="mac-btn mac-btn--small file-chip__remove"
                    :disabled="isConverting"
                    aria-label="移除文件"
                    @click.stop="removeFile"
                  >
                    ✕
                  </button>
                </div>

                <!-- 未选文件 -->
                <template v-else>
                  <span class="dropzone__icon">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="1.5"
                      aria-hidden="true"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                      />
                    </svg>
                  </span>
                  <p class="dropzone__title">
                    {{ isDragging ? '松开即可上传视频' : '点击或拖拽视频到此处' }}
                  </p>
                  <p class="dropzone__hint">
                    MP4 / AVI / MKV / MOV / WebM · 不超过 200MB
                  </p>
                </template>
              </div>

              <!-- 有文件后的操作区 -->
              <div v-if="selectedFile" class="convert-area">
                <!-- 预览 -->
                <div v-if="videoUrl" class="video-wrap">
                  <video
                    :src="videoUrl"
                    controls
                    class="video-preview"
                  >
                    您的浏览器不支持视频播放
                  </video>
                </div>

                <!-- 格式选择 -->
                <div class="field-block">
                  <p class="field-label">输出格式</p>
                  <div
                    class="seg"
                    role="tablist"
                    :style="{ '--seg-count': audioFormats.length }"
                  >
                    <span
                      class="seg__slider"
                      :style="{ '--seg-index': selectedFormatIndex }"
                      aria-hidden="true"
                    />
                    <button
                      v-for="item in audioFormats"
                      :key="item.value"
                      type="button"
                      role="tab"
                      class="seg__item"
                      :class="{ 'seg__item--active': selectedFormat === item.value }"
                      :aria-selected="selectedFormat === item.value"
                      :disabled="isConverting"
                      @click="selectedFormat = item.value"
                    >
                      {{ item.label }}
                    </button>
                  </div>
                </div>

                <!-- 操作按钮 -->
                <div class="action-row">
                  <button
                    type="button"
                    class="mac-btn mac-btn--primary mac-btn--action"
                    :disabled="isConverting"
                    @click="convertToAudio"
                  >
                    <span v-if="isConverting" class="btn-spinner" aria-hidden="true" />
                    {{ isConverting ? '转换中…' : '转换为音频' }}
                  </button>
                  <button
                    type="button"
                    class="mac-btn mac-btn--ghost"
                    :disabled="isConverting"
                    @click="removeFile"
                  >
                    重选
                  </button>
                </div>

                <!-- 进度 -->
                <div v-if="isConverting" class="progress-block">
                  <div class="progress-meta">
                    <span>{{ conversionStatus }}</span>
                    <span class="progress-meta__num">{{ conversionProgress }}%</span>
                  </div>
                  <div
                    class="progress-track"
                    role="progressbar"
                    :aria-valuenow="conversionProgress"
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div
                      class="progress-fill"
                      :style="{ width: `${conversionProgress}%` }"
                    />
                  </div>
                </div>

                <!-- 错误 -->
                <div v-if="errorMessage" class="error-banner" role="alert">
                  {{ errorMessage }}
                </div>

                <!-- 结果 -->
                <div v-if="audioUrl" class="result-card">
                  <div class="result-card__head">
                    <h3 class="result-card__title">转换结果</h3>
                    <span v-if="audioFileSize" class="size-badge">
                      {{ formatBytes(audioFileSize) }}
                    </span>
                  </div>

                  <audio :src="audioUrl" controls class="audio-player">
                    您的浏览器不支持音频播放
                  </audio>

                  <div class="result-card__actions">
                    <a
                      :href="audioUrl"
                      :download="audioFileName"
                      class="mac-btn mac-btn--success"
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
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
                        />
                      </svg>
                      下载 {{ selectedFormat.toUpperCase() }}
                    </a>
                    <span class="result-card__name">{{ audioFileName }}</span>
                  </div>
                </div>
              </div>
            </section>

            <p class="page-foot">
              支持 MP4、AVI、MKV、MOV、WebM · 输出 MP3 / WAV / AAC
            </p>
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
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  tool: true,
  title: '视频转音频',
  icon: 'headphones',
  group: '媒体类',
  layout: false,
});

/* ———————— 桌面外壳（主题 / 快捷 Dock / 时钟） ———————— */
const { dockTools, nameOf, goTool } = useDockTools();
const themeStore = useThemeStore();
const { isDark } = storeToRefs(themeStore);
const { toggleTheme } = themeStore;

const iconStyle = (path) => {
  const icon = getTabletToolIcon(path);
  return { '--icon-a': icon.from, '--icon-b': icon.to };
};

const iconSvg = (path) => getTabletToolIcon(path).svg;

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

const onBarPointerDown = (event) => {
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

const onBarPointerMove = (event) => {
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

const onBarPointerUp = (event) => {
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

/* ———————— 视频转音频逻辑 ———————— */
const MAX_FILE_SIZE = 200 * 1024 * 1024;
const VIDEO_EXTENSIONS = [
  'mp4',
  'avi',
  'mkv',
  'mov',
  'webm',
  'flv',
  'wmv',
  'm4v',
  'mpeg',
  'mpg',
  '3gp',
];

const audioFormats = [
  { value: 'mp3', label: 'MP3' },
  { value: 'wav', label: 'WAV' },
  { value: 'aac', label: 'AAC' },
];

const fileInput = ref(null);
const selectedFile = ref(null);
const videoUrl = ref('');
const audioUrl = ref('');
const audioFileName = ref('converted-audio.mp3');
const audioFileSize = ref(0);
const selectedFormat = ref('mp3');
const isDragging = ref(false);
const dragCounter = ref(0);

const isConverting = ref(false);
const conversionProgress = ref(0);
const conversionStatus = ref('准备转换...');
const errorMessage = ref('');
let errorTimer = null;
let activeXhr = null;

const selectedFormatIndex = computed(() =>
  Math.max(
    0,
    audioFormats.findIndex(item => item.value === selectedFormat.value),
  ),
);

const formatBytes = bytes => {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const isVideoFile = file => {
  if (file.type?.startsWith('video/')) return true;
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return VIDEO_EXTENSIONS.includes(ext);
};

const revokeUrl = url => {
  if (url) {
    URL.revokeObjectURL(url);
  }
};

const clearErrorTimer = () => {
  if (errorTimer) {
    clearTimeout(errorTimer);
    errorTimer = null;
  }
};

const showError = message => {
  clearErrorTimer();
  errorMessage.value = message;
  isConverting.value = false;
  errorTimer = setTimeout(() => {
    errorMessage.value = '';
    errorTimer = null;
  }, 6000);
};

const triggerFileInput = () => {
  if (!isConverting.value) {
    fileInput.value?.click();
  }
};

const resetMediaState = () => {
  revokeUrl(videoUrl.value);
  revokeUrl(audioUrl.value);
  selectedFile.value = null;
  videoUrl.value = '';
  audioUrl.value = '';
  audioFileSize.value = 0;
  isConverting.value = false;
  conversionProgress.value = 0;
  conversionStatus.value = '准备转换...';
  errorMessage.value = '';
  clearErrorTimer();
};

const setSelectedFile = file => {
  if (!file) return;

  if (!isVideoFile(file)) {
    showError('请选择有效的视频文件');
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    showError('视频文件过大，请上传不超过 200MB 的文件');
    return;
  }

  resetMediaState();
  selectedFile.value = file;
  videoUrl.value = URL.createObjectURL(file);
};

const handleFileSelect = event => {
  const file = event.target.files?.[0];
  if (file) {
    setSelectedFile(file);
  }
};

const removeFile = () => {
  if (isConverting.value) return;
  if (activeXhr) {
    activeXhr.abort();
    activeXhr = null;
  }
  resetMediaState();
  if (fileInput.value) {
    fileInput.value.value = '';
  }
};

const onDragEnter = () => {
  if (isConverting.value) return;
  dragCounter.value += 1;
  isDragging.value = true;
};

const onDragOver = () => {
  if (isConverting.value) return;
  isDragging.value = true;
};

const onDragLeave = () => {
  dragCounter.value = Math.max(0, dragCounter.value - 1);
  if (dragCounter.value === 0) {
    isDragging.value = false;
  }
};

const onDrop = event => {
  dragCounter.value = 0;
  isDragging.value = false;
  if (isConverting.value) return;

  const file = event.dataTransfer?.files?.[0];
  if (file) {
    setSelectedFile(file);
  }
};

const parseFileNameFromDisposition = header => {
  if (!header) return '';

  const utf8Match = header.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim().replace(/["']/g, ''));
    } catch {
      // ignore decode error
    }
  }

  const plainMatch = header.match(/filename\s*=\s*"([^"]+)"/i);
  if (plainMatch?.[1]) return plainMatch[1];

  const plainMatch2 = header.match(/filename\s*=\s*([^;]+)/i);
  if (plainMatch2?.[1]) return plainMatch2[1].trim().replace(/["']/g, '');

  return '';
};

const buildDefaultAudioName = () => {
  const originalName = selectedFile.value?.name || 'converted-audio';
  const nameWithoutExt =
    originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
  return `${nameWithoutExt}.${selectedFormat.value}`;
};

const requestConvert = formData =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    activeXhr = xhr;

    xhr.open('POST', '/api/convertVideoToAudio');
    xhr.responseType = 'blob';

    xhr.upload.onprogress = event => {
      if (!event.lengthComputable) return;
      const uploadPercent = Math.round((event.loaded / event.total) * 70);
      conversionProgress.value = Math.min(uploadPercent, 70);
      conversionStatus.value = '正在上传视频文件...';
    };

    xhr.upload.onload = () => {
      conversionProgress.value = Math.max(conversionProgress.value, 75);
      conversionStatus.value = '服务器正在提取并编码音频...';
    };

    xhr.onprogress = () => {
      if (conversionProgress.value < 90) {
        conversionProgress.value = 90;
        conversionStatus.value = '正在接收音频文件...';
      }
    };

    xhr.onload = () => {
      activeXhr = null;
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        blob: xhr.response,
        contentType: xhr.getResponseHeader('content-type') || '',
        contentDisposition: xhr.getResponseHeader('content-disposition') || '',
      });
    };

    xhr.onerror = () => {
      activeXhr = null;
      reject(new Error('网络错误，请检查网络后重试'));
    };

    xhr.onabort = () => {
      activeXhr = null;
      reject(new Error('转换已取消'));
    };

    xhr.send(formData);
  });

const readErrorMessage = async blob => {
  try {
    const text = await blob.text();
    const data = JSON.parse(text);
    return data.message || data.statusMessage || '转换失败，请重试';
  } catch {
    return '转换失败，请重试';
  }
};

const convertToAudio = async () => {
  if (!selectedFile.value || isConverting.value) {
    return;
  }

  isConverting.value = true;
  conversionProgress.value = 0;
  conversionStatus.value = '准备上传...';
  errorMessage.value = '';
  clearErrorTimer();

  revokeUrl(audioUrl.value);
  audioUrl.value = '';
  audioFileSize.value = 0;

  try {
    const formData = new FormData();
    formData.append('video', selectedFile.value);
    formData.append('format', selectedFormat.value);

    const response = await requestConvert(formData);

    if (!response.ok) {
      const message = await readErrorMessage(response.blob);
      throw new Error(message);
    }

    const contentType = response.contentType.toLowerCase();
    if (contentType.includes('application/json')) {
      const message = await readErrorMessage(response.blob);
      throw new Error(message);
    }

    const parsedName = parseFileNameFromDisposition(response.contentDisposition);
    audioFileName.value = parsedName || buildDefaultAudioName();
    audioFileSize.value = response.blob.size || 0;
    audioUrl.value = URL.createObjectURL(response.blob);

    conversionProgress.value = 100;
    conversionStatus.value = '转换完成！';
  } catch (error) {
    console.error('转换错误:', error);
    showError(`转换失败: ${error.message || '未知错误'}`);
  } finally {
    isConverting.value = false;
    activeXhr = null;
  }
};

onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);
});

onUnmounted(() => {
  window.clearInterval(clockTimer);
  window.removeEventListener('resize', onResize);
  if (activeXhr) {
    activeXhr.abort();
    activeXhr = null;
  }
  clearErrorTimer();
  revokeUrl(videoUrl.value);
  revokeUrl(audioUrl.value);
});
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
  --mac-seg-active: #ffffff;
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
  width: min(880px, 100%);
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

/* ———————————— 窗口内容 ———————————— */
.audio-body {
  flex: 1;
  min-height: 0;
  padding: 16px 18px 20px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
}

.audio-body::-webkit-scrollbar {
  width: 9px;
}

.audio-body::-webkit-scrollbar-track {
  background: transparent;
}

.audio-body::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-text) 24%, transparent);
  background-clip: padding-box;
}

.audio-content {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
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

.panel {
  display: flex;
  flex-direction: column;
  margin-top: 14px;
  overflow: hidden;
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
}

.dropzone {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 200px;
  margin: 14px;
  padding: 20px 16px;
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

.dropzone--filled {
  min-height: 0;
  padding: 14px;
}

.hidden-input {
  display: none;
}

.dropzone__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: color-mix(in oklab, var(--mac-accent) 18%, transparent);
  color: var(--mac-accent);
}

.dropzone__icon svg {
  width: 26px;
  height: 26px;
}

.dropzone__title {
  margin: 0;
  color: var(--mac-text);
  font-size: 13.5px;
  font-weight: 600;
}

.dropzone__hint {
  margin: 0;
  color: var(--mac-text-dim);
  font-size: 11.5px;
}

.file-chip {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  max-width: 100%;
  padding: 9px 10px 9px 12px;
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  background: var(--mac-editor-bg);
  text-align: left;
  cursor: default;
}

.file-chip__icon {
  flex: none;
  width: 22px;
  height: 22px;
  color: var(--mac-accent);
}

.file-chip__info {
  min-width: 0;
}

.file-chip__name {
  margin: 0;
  overflow: hidden;
  color: var(--mac-text);
  font-size: 13px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-chip__size {
  margin: 2px 0 0;
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11px;
}

.file-chip__remove {
  flex: none;
  width: 26px;
  padding: 0;
}

.convert-area {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  border-top: 1px solid var(--mac-hairline);
}

.video-wrap {
  overflow: hidden;
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  background: #000;
}

.video-preview {
  display: block;
  width: 100%;
  max-height: 260px;
  margin: 0 auto;
  object-fit: contain;
}

.field-label {
  margin: 0 0 8px;
  color: var(--mac-text-dim);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.seg {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  padding: 3px;
  border: 1px solid var(--mac-border);
  border-radius: 10px;
  background: var(--mac-hover);
}

.seg__slider {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  width: calc((100% - 6px) / var(--seg-count));
  border-radius: 8px;
  background: var(--mac-seg-active);
  box-shadow:
    0 1px 4px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
  transform: translateX(calc(var(--seg-index) * 100%));
  transition: transform 0.28s cubic-bezier(0.22, 0.9, 0.3, 1);
  pointer-events: none;
}

:global(html[data-theme='light'] .mac-home) .seg__slider {
  box-shadow:
    0 1px 4px rgba(0, 0, 0, 0.12),
    0 0 0 0.5px rgba(0, 0, 0, 0.04);
}

.seg__item {
  position: relative;
  z-index: 1;
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: 32px;
  padding: 0 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--mac-text-dim);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.15s ease;
}

.seg__item:hover:not(:disabled) {
  color: var(--mac-text);
}

.seg__item--active {
  color: var(--mac-text);
  font-weight: 600;
}

.seg__item:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.seg__item:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: -2px;
}

.action-row {
  display: flex;
  gap: 8px;
}

.mac-btn--action {
  flex: 1;
  height: 34px;
  font-size: 13px;
}

.mac-btn--ghost {
  width: 96px;
  height: 34px;
  font-size: 13px;
}

.btn-spinner {
  width: 13px;
  height: 13px;
  margin-right: 6px;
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

.progress-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.progress-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: var(--mac-text-dim);
  font-size: 12px;
}

.progress-meta__num {
  color: var(--mac-text);
  font-family: var(--mac-mono);
}

.progress-track {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--mac-hover-strong);
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--mac-accent);
  transition: width 0.25s ease;
}

.error-banner {
  padding: 9px 12px;
  border: 1px solid color-mix(in oklab, var(--mac-danger) 45%, transparent);
  border-radius: 9px;
  background: color-mix(in oklab, var(--mac-danger) 14%, transparent);
  color: var(--mac-danger);
  font-size: 12.5px;
  line-height: 1.45;
}

.result-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  border: 1px solid color-mix(in oklab, var(--mac-success) 32%, transparent);
  border-radius: 10px;
  background: color-mix(in oklab, var(--mac-success) 8%, transparent);
}

.result-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.result-card__title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}

.size-badge {
  padding: 2px 7px;
  border: 1px solid var(--mac-border);
  border-radius: 999px;
  background: var(--mac-hover);
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11px;
}

.audio-player {
  width: 100%;
  height: 40px;
}

.result-card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.result-card__actions .mac-btn svg {
  width: 14px;
  height: 14px;
}

.result-card__name {
  overflow: hidden;
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.page-foot {
  margin: 14px 0 0;
  color: var(--mac-text-dim);
  font-size: 11.5px;
  text-align: center;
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
  text-decoration: none;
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

  .audio-body {
    padding: 12px 12px 16px;
  }

  .page-title {
    font-size: 16px;
  }

  .dropzone {
    min-height: 170px;
    margin: 12px;
  }

  .convert-area {
    padding: 12px;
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
  .seg__slider,
  .progress-fill {
    transition: none;
  }

  .btn-spinner {
    animation: none;
  }
}
</style>
