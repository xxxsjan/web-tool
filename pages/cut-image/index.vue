<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">图片去黑边</span>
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
        aria-label="图片去黑边窗口"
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
              title="重置"
              aria-label="重置"
              @click="reset"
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
            <span class="app-window__icon" :style="iconStyle('/cut-image')">
              <span class="app-window__glyph" v-html="iconSvg('/cut-image')" aria-hidden="true" />
            </span>
            <span>图片去黑边</span>
          </div>

          <div class="app-window__meta" data-no-drag>
            <span>框选 → 粗略裁剪 → 微调 → 导出</span>
          </div>
        </div>

        <!-- 窗口主体 -->
        <div class="app-window__body">
          <div class="cut-content">
    <header class="cut-head">
      <h1 class="cut-title">
        图片去黑边
      </h1>
      <p class="cut-subtitle">
        框选 → 粗略裁剪 → 微调 → 导出
      </p>
    </header>

    <!-- 空状态 -->
    <div v-if="!imgBaseUrl" class="mx-auto w-full max-w-lg">
      <div
        class="bg-container is-empty relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-app bg-base-100/80 shadow-lg backdrop-blur-sm"
        :class="{ 'ring-2 ring-primary ring-offset-2 ring-offset-base-100': isDragging }" v-loading="loading"
        @dragenter.prevent="onDragEnter" @dragover.prevent="onDragOver" @dragleave.prevent="onDragLeave"
        @drop.prevent="onDrop">
        <div class="px-bg"></div>
        <label
          class="upload-zone absolute inset-3 z-10 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 text-center transition-colors sm:inset-4"
          :class="isDragging
            ? 'border-primary bg-primary/10'
            : 'border-base-content/25 hover:border-primary hover:bg-base-100/40'">
          <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24"
              stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
          </span>
          <span class="text-base font-medium text-base-content">
            {{ isDragging ? '松开即可上传' : '点击或拖拽图片到此处' }}
          </span>
          <span class="text-xs text-base-content/50">支持 PNG / JPG / JPEG</span>
          <input ref="fileInput" type="file" class="sr-only" accept=".png,.jpg,.jpeg,image/png,image/jpeg"
            @change="fileChange" />
        </label>
      </div>
    </div>

    <!-- 有图：预览 + 操作面板 -->
    <div v-else class="flex w-full flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
      <!-- 左侧：原图选区 -->
      <div class="flex min-w-0 w-full flex-1 flex-col">
        <div class="mb-2 flex items-center justify-between gap-2">
          <span class="text-sm font-medium text-base-content">原图选区</span>
          <span v-if="sourceWidth" class="font-mono text-[11px] text-base-content/50">
            {{ sourceWidth }}×{{ sourceHeight }}
            <template v-if="sourceFileSize"> · {{ formatBytes(sourceFileSize) }}</template>
          </span>
        </div>
        <div
          class="bg-container has-image relative flex w-full items-center justify-center rounded-2xl border border-app bg-base-100/80 shadow-lg backdrop-blur-sm"
          v-loading="loading">
          <div class="px-bg"></div>
          <div class="mask-bg"></div>
          <div class="preview-container has-img">
            <img :src="imgBaseUrl" alt="" class="preview-img" />
            <div class="cut-wrapper">
              <div class="cropper-crop-box" :style="{
                width: moveElWidth + 'px',
                height: moveElHeight + 'px',
                transform: `translate3d(${translateX}px, ${translateY}px, 0px)`,
              }">
                <span class="cropper-face" @mousedown="handleMoveEl" @touchstart.prevent="handleMoveEl"></span>
                <span class="crop-info">
                  {{ parseInt(moveElWidth) }} × {{ parseInt(moveElHeight) }}
                </span>
                <span>
                  <span class="crop-line line-n" @mousedown="handleLineDown($event, 'n')"
                    @touchstart.prevent="handleLineDown($event, 'n')"></span>
                  <span class="crop-line line-w" @mousedown="handleLineDown($event, 'w')"
                    @touchstart.prevent="handleLineDown($event, 'w')"></span>
                  <span class="crop-line line-s" @mousedown="handleLineDown($event, 's')"
                    @touchstart.prevent="handleLineDown($event, 's')"></span>
                  <span class="crop-line line-e" @mousedown="handleLineDown($event, 'e')"
                    @touchstart.prevent="handleLineDown($event, 'e')"></span>
                  <span class="crop-point point1 nw" @mousedown="handleLineDown($event, 'nw')"
                    @touchstart.prevent="handleLineDown($event, 'nw')"></span>
                  <span class="crop-point point2 n" @mousedown="handleLineDown($event, 'n')"
                    @touchstart.prevent="handleLineDown($event, 'n')"></span>
                  <span class="crop-point point3 ne" @mousedown="handleLineDown($event, 'ne')"
                    @touchstart.prevent="handleLineDown($event, 'ne')"></span>
                  <span class="crop-point point4 w" @mousedown="handleLineDown($event, 'w')"
                    @touchstart.prevent="handleLineDown($event, 'w')"></span>
                  <span class="crop-point point5 e" @mousedown="handleLineDown($event, 'e')"
                    @touchstart.prevent="handleLineDown($event, 'e')"></span>
                  <span class="crop-point point6 sw" @mousedown="handleLineDown($event, 'sw')"
                    @touchstart.prevent="handleLineDown($event, 'sw')"></span>
                  <span class="crop-point point7 s" @mousedown="handleLineDown($event, 's')"
                    @touchstart.prevent="handleLineDown($event, 's')"></span>
                  <span class="crop-point point8 se" @mousedown="handleLineDown($event, 'se')"
                    @touchstart.prevent="handleLineDown($event, 'se')"></span>
                </span>
              </div>
            </div>
          </div>
        </div>
        <p class="mt-2 text-center text-[11px] text-base-content/50 sm:text-xs">
          拖动选区 / 拖角点调整范围 · 松手后自动检测黑边
        </p>
        <div class="mt-3 flex gap-2 sm:hidden">
          <button class="btn btn-primary btn-sm flex-1" :disabled="loading" @click="handleCut">
            {{ loading ? '处理中…' : '粗略裁剪' }}
          </button>
          <button class="btn btn-ghost btn-sm shrink-0 border border-app-strong" @click="reset">
            重选
          </button>
        </div>
      </div>

      <!-- 右侧：流水线操作 -->
      <aside class="w-full shrink-0 lg:sticky lg:top-4 lg:w-80 xl:w-96">
        <div
          class="pipeline tool-panel p-4 sm:p-5">
          <div class="mb-4 flex items-center justify-between gap-2">
            <h2 class="text-sm font-semibold text-base-content">处理流水线</h2>
            <button type="button" class="btn btn-ghost btn-xs border border-app-strong" @click="reset">
              重选图片
            </button>
          </div>

          <ol class="pipeline-list">
            <!-- Step 1 -->
            <li class="pipeline-step" :class="{ 'is-done': !!outputWidth, 'is-active': !outputWidth }">
              <div class="pipeline-rail" aria-hidden="true">
                <span class="pipeline-dot">1</span>
                <span class="pipeline-line"></span>
              </div>
              <div class="pipeline-body">
                <div class="pipeline-head">
                  <span class="pipeline-title">粗略裁剪</span>
                  <span class="pipeline-hint">检测上下黑边</span>
                </div>
                <div class="hidden gap-2 sm:flex">
                  <button class="btn btn-primary btn-sm flex-1" :disabled="loading" @click="handleCut">
                    {{ loading ? '处理中…' : outputWidth ? '重新检测' : '开始裁剪' }}
                  </button>
                </div>
                <p class="mt-1.5 text-[11px] leading-snug text-base-content/45 sm:hidden">
                  请使用上方按钮完成粗略裁剪
                </p>
              </div>
            </li>

            <!-- Step 2 -->
            <li class="pipeline-step" :class="{
              'is-done': !!outputWidth,
              'is-active': !!outputWidth,
              'is-locked': !outputWidth,
            }">
              <div class="pipeline-rail" aria-hidden="true">
                <span class="pipeline-dot">2</span>
                <span class="pipeline-line"></span>
              </div>
              <div class="pipeline-body">
                <div class="pipeline-head">
                  <span class="pipeline-title">预览核对</span>
                  <span v-if="outputWidth" class="badge badge-ghost badge-sm font-mono">
                    {{ outputWidth }}×{{ outputHeight }}
                  </span>
                  <span v-else class="pipeline-hint">待生成</span>
                </div>

                <button type="button"
                  class="result-img-container group relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-app bg-white p-2 text-left sm:h-40 sm:p-3"
                  :class="resultPreviewUrl ? 'cursor-zoom-in hover:border-primary/50' : 'cursor-default opacity-70'"
                  :disabled="!resultPreviewUrl" @click="openPreviewDialog">
                  <img v-if="resultPreviewUrl" :src="resultPreviewUrl" alt="裁剪结果"
                    class="max-h-full max-w-full object-contain" />
                  <span v-else class="px-3 text-center text-xs text-base-content/40">
                    {{ loading ? '生成预览中…' : '完成步骤 1 后显示结果' }}
                  </span>
                  <span v-if="resultPreviewUrl"
                    class="pointer-events-none absolute bottom-2 right-2 rounded bg-black/55 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    点击放大
                  </span>
                </button>


              </div>
            </li>

            <!-- Step 3 -->
            <li class="pipeline-step" :class="{
              'is-done': customTop !== 0 || customBottom !== 0,
              'is-active': !!outputWidth,
              'is-locked': !outputWidth,
            }">
              <div class="pipeline-rail" aria-hidden="true">
                <span class="pipeline-dot">3</span>
                <span class="pipeline-line"></span>
              </div>
              <div class="pipeline-body">
                <div class="pipeline-head">
                  <span class="pipeline-title">边缘微调</span>
                  <button v-if="outputWidth && (customTop !== 0 || customBottom !== 0)" type="button"
                    class="btn btn-ghost btn-xs text-base-content/50" @click="resetCustom">
                    重置
                  </button>
                  <span v-else class="pipeline-hint">±40px</span>
                </div>

                <template v-if="outputWidth">
                  <div class="grid grid-cols-2 gap-2.5">
                    <label class="flex flex-col gap-1 text-xs text-base-content/70">
                      <span>上边 {{ customTop > 0 ? '多裁' : customTop < 0 ? '少裁' : '' }}</span>
                      <div class="stepper">
                        <button type="button" class="stepper__btn stepper__btn--minus" :disabled="customTop <= -40"
                          @click="customTop = clamp(customTop - 1, -40, 40)">−</button>
                        <span class="stepper__val">{{ customTop > 0 ? '+' : '' }}{{ customTop }}</span>
                        <button type="button" class="stepper__btn stepper__btn--plus" :disabled="customTop >= 40"
                          @click="customTop = clamp(customTop + 1, -40, 40)">+</button>
                      </div>
                    </label>
                    <label class="flex flex-col gap-1 text-xs text-base-content/70">
                      <span>下边 {{ customBottom > 0 ? '多裁' : customBottom < 0 ? '少裁' : '' }}</span>
                      <div class="stepper">
                        <button type="button" class="stepper__btn stepper__btn--minus" :disabled="customBottom <= -40"
                          @click="customBottom = clamp(customBottom - 1, -40, 40)">−</button>
                        <span class="stepper__val">{{ customBottom > 0 ? '+' : '' }}{{ customBottom }}</span>
                        <button type="button" class="stepper__btn stepper__btn--plus" :disabled="customBottom >= 40"
                          @click="customBottom = clamp(customBottom + 1, -40, 40)">+</button>
                      </div>
                    </label>
                  </div>
                  <p class="mt-1.5 text-[11px] leading-snug text-base-content/45">
                    正数多裁，负数少裁；改完自动刷新预览
                  </p>
                </template>
                <p v-else class="text-[11px] text-base-content/40">先完成粗略裁剪</p>
              </div>
            </li>

            <!-- Step 4 -->
            <li class="pipeline-step is-last" :class="{
              'is-active': !!outputWidth,
              'is-locked': !outputWidth,
            }">
              <div class="pipeline-rail" aria-hidden="true">
                <span class="pipeline-dot">4</span>
              </div>
              <div class="pipeline-body">
                <div class="pipeline-head">
                  <span class="pipeline-title">导出保存</span>
                  <span class="pipeline-hint">选格式后下载</span>
                </div>

                <template v-if="outputWidth">
                  <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    <label v-for="opt in exportFormatOptions" :key="opt.value" class="cursor-pointer">
                      <input v-model="exportFormat" type="radio" class="peer hidden" name="export-format"
                        :value="opt.value" />
                      <span class="btn btn-ghost btn-xs w-full border border-app-strong peer-checked:btn-primary">
                        {{ opt.label }}
                      </span>
                    </label>
                  </div>
                  <div v-if="exportFormat !== 'png'" class="mt-2 space-y-1">
                    <div class="flex justify-between text-xs text-base-content/60">
                      <span>画质</span>
                      <span class="font-mono">{{ Math.round(exportQuality * 100) }}%</span>
                    </div>
                    <input v-model.number="exportQuality" type="range" min="0.7" max="0.98" step="0.01"
                      class="range range-primary range-xs w-full" />
                  </div>
                
                  <div v-if="sourceWidth && outputWidth"
                    class="mt-2 space-y-1 rounded-lg bg-base-200/60 px-2.5 py-2 text-[11px]">
                    <div class="flex justify-between gap-2 text-base-content/70">
                      <span>原图</span>
                      <span class="truncate font-mono text-base-content">
                        {{ sourceWidth }}×{{ sourceHeight }} · {{ formatBytes(sourceFileSize) }}
                        <span class="text-base-content/50">({{ sourceExtLabel }})</span>
                      </span>
                    </div>
                    <div class="flex justify-between gap-2 text-base-content/70">
                      <span>输出</span>
                      <span class="truncate font-mono text-base-content">
                        {{ outputWidth }}×{{ outputHeight }} · {{ formatBytes(outputFileSize) }}
                        <span class="text-base-content/50">({{ outputExtLabel }})</span>
                      </span>
                    </div>
                    <div v-if="sizeSavedLabel" class="border-t border-app-muted pt-1 text-success">
                      {{ sizeSavedLabel }}
                    </div>
                  </div>

                  <button class="btn btn-success btn-sm mt-3 w-full sm:btn-md" :disabled="loading" @click="save">
                    保存图片
                  </button>
                </template>
                <p v-else class="text-[11px] text-base-content/40">先完成粗略裁剪</p>
              </div>
            </li>
          </ol>

        </div>
      </aside>
    </div>

    <el-dialog v-model="previewDialogVisible" title="输出预览" width="min(92vw, 960px)" align-center destroy-on-close
      class="cut-preview-dialog" append-to-body>
      <div class="cut-preview-stage">
        <img v-if="resultPreviewUrl" :src="resultPreviewUrl" alt="裁剪结果大图" class="cut-preview-img" />
      </div>
      <template #footer>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-mono text-xs text-base-content/55">
            <template v-if="outputWidth">
              {{ outputWidth }}×{{ outputHeight }}
              <template v-if="outputFileSize">
                · {{ formatBytes(outputFileSize) }}
              </template>
            </template>
          </span>
          <div class="flex gap-2">
            <button type="button" class="btn btn-ghost btn-sm" @click="previewDialogVisible = false">
              关闭
            </button>
            <button type="button" class="btn btn-success btn-sm" :disabled="!outputWidth || loading" @click="save">
              保存图片
            </button>
          </div>
        </div>
      </template>
    </el-dialog>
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
import { onMounted, onUnmounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  tool: true,
  title: '图片去黑边',
  icon: 'content-view',
  group: '媒体类',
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

onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);
});

onUnmounted(() => {
  window.clearInterval(clockTimer);
  window.removeEventListener('resize', onResize);
});
</script>
<script>
import { ElMessageBox } from 'element-plus';

function supportsWebP() {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob),
      type,
      type === 'image/png' ? undefined : quality,
    );
  });
}

export default {
  name: 'cut-image',

  data() {
    return {
      loading: false,
      imgBaseUrl: '',
      isDragging: false,
      _dragDepth: 0,
      customTop: 0,
      customBottom: 0,
      calcData: {},
      outputWidth: 0,
      outputHeight: 0,
      outputFileSize: 0,
      outputMime: 'image/png',
      sourceWidth: 0,
      sourceHeight: 0,
      sourceFileSize: 0,
      sourceMime: '',
      exportFormat: 'jpeg',
      exportQuality: 0.92,
      webpSupported: true,
      translateX: 0,
      translateY: 0,
      moveElWidth: 200,
      moveElHeight: 150,
      previewImgWidth: 0,
      previewImgHeight: 0,
      isMove: false,
      _cutWorker: null,
      _cutReqId: 0,
      _cutAbsOffset: 0,
      _sourceImg: null,
      _outputCanvas: null,
      _outputBlob: null,
      resultPreviewUrl: '',
      previewDialogVisible: false,
      _encodeToken: 0,
      _skipCustomWatch: false,
      _qualityTimer: null,
      _customTimer: null,
    };
  },
  computed: {
    exportFormatOptions() {
      const opts = [
        { value: 'auto', label: '智能' },
        { value: 'webp', label: 'WebP' },
        { value: 'jpeg', label: 'JPEG' },
        { value: 'png', label: 'PNG 无损' },
      ];
      if (!this.webpSupported) {
        return opts.filter((o) => o.value !== 'webp');
      }
      return opts;
    },
    outputExtLabel() {
      const map = {
        'image/webp': 'WebP',
        'image/jpeg': 'JPEG',
        'image/png': 'PNG',
      };
      return map[this.outputMime] || 'IMG';
    },
    sourceExtLabel() {
      const mime = (this.sourceMime || '').toLowerCase();
      if (mime.includes('jpeg') || mime.includes('jpg')) return 'JPEG';
      if (mime.includes('png')) return 'PNG';
      if (mime.includes('webp')) return 'WebP';
      if (mime.includes('gif')) return 'GIF';
      return mime ? mime.replace(/^image\//, '').toUpperCase() : 'IMG';
    },
    sizeSavedLabel() {
      if (!this.sourceFileSize || !this.outputFileSize) return '';
      const diff = this.sourceFileSize - this.outputFileSize;
      if (diff > 0) {
        const pct = ((diff / this.sourceFileSize) * 100).toFixed(1);
        return `体积约减少 ${this.formatBytes(diff)}（${pct}%）`;
      }
      if (diff < 0) {
        return `体积约增加 ${this.formatBytes(-diff)}（可改用 WebP/JPEG 或调低画质）`;
      }
      return '体积基本不变';
    },
  },
  watch: {
    exportFormat() {
      this.refreshEncodedOutput();
    },
    exportQuality() {
      clearTimeout(this._qualityTimer);
      this._qualityTimer = setTimeout(() => {
        this.refreshEncodedOutput();
      }, 120);
    },
    customTop() {
      this.scheduleCustomPreview();
    },
    customBottom() {
      this.scheduleCustomPreview();
    },
  },
  beforeUnmount() {
    this.terminateCutWorker();
    this.revokeOutputUrl();
    clearTimeout(this._qualityTimer);
    clearTimeout(this._customTimer);
  },
  mounted() {
    this.webpSupported = supportsWebP();
    if (!this.webpSupported && this.exportFormat === 'webp') {
      this.exportFormat = 'jpeg';
    }
  },
  methods: {
    formatBytes(bytes) {
      const n = Number(bytes);
      if (!Number.isFinite(n) || n < 0) return '—';
      if (n < 1024) return `${n} B`;
      if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
      return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    },
    clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    },
    revokeOutputUrl() {
      if (this.resultPreviewUrl) {
        URL.revokeObjectURL(this.resultPreviewUrl);
        this.resultPreviewUrl = '';
      }
    },
    scheduleCustomPreview() {
      if (this._skipCustomWatch) return;
      if (!this.calcData.top && this.calcData.top !== 0) return;
      clearTimeout(this._customTimer);
      this._customTimer = setTimeout(() => {
        this.handleCustom();
      }, 150);
    },
    resetCustom() {
      this._skipCustomWatch = true;
      this.customTop = 0;
      this.customBottom = 0;
      this.$nextTick(() => {
        this._skipCustomWatch = false;
        this.handleCustom();
      });
    },
    onDragEnter() {
      this._dragDepth += 1;
      this.isDragging = true;
    },
    onDragOver() {
      this.isDragging = true;
    },
    onDragLeave() {
      this._dragDepth = Math.max(0, this._dragDepth - 1);
      if (this._dragDepth === 0) this.isDragging = false;
    },
    onDrop(e) {
      this._dragDepth = 0;
      this.isDragging = false;
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      if (!/^image\/(png|jpeg|jpg)$/i.test(file.type) && !/\.(png|jpe?g)$/i.test(file.name)) {
        return;
      }
      this.loadFile(file);
    },
    openPreviewDialog() {
      if (!this.resultPreviewUrl) return;
      this.previewDialogVisible = true;
    },
    resolveExportMime() {
      const format = this.exportFormat;
      if (format === 'png') return 'image/png';
      if (format === 'jpeg') return 'image/jpeg';
      if (format === 'webp') {
        return this.webpSupported ? 'image/webp' : 'image/jpeg';
      }
      if (this.webpSupported) return 'image/webp';
      if (this.sourceMime.includes('jpeg') || this.sourceMime.includes('jpg')) {
        return 'image/jpeg';
      }
      return 'image/png';
    },
    mimeToExt(mime) {
      if (mime === 'image/webp') return 'webp';
      if (mime === 'image/jpeg') return 'jpg';
      return 'png';
    },
    async refreshEncodedOutput() {
      if (!this._outputCanvas) return;
      const token = ++this._encodeToken;
      const mime = this.resolveExportMime();
      const quality = this.exportQuality;

      let sourceCanvas = this._outputCanvas;
      if (mime === 'image/jpeg') {
        const c = document.createElement('canvas');
        c.width = sourceCanvas.width;
        c.height = sourceCanvas.height;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(sourceCanvas, 0, 0);
        sourceCanvas = c;
      }

      let blob = await canvasToBlob(sourceCanvas, mime, quality);

      if (!blob && mime === 'image/webp') {
        blob = await canvasToBlob(sourceCanvas, 'image/jpeg', quality);
      }
      if (!blob || token !== this._encodeToken) return;

      this.outputMime = blob.type || mime;
      this.outputFileSize = blob.size;
      this._outputBlob = blob;

      this.revokeOutputUrl();
      this.resultPreviewUrl = URL.createObjectURL(blob);
    },
    terminateCutWorker() {
      if (this._cutWorker) {
        this._cutWorker.terminate();
        this._cutWorker = null;
      }
    },
    getCutWorker() {
      if (this._cutWorker) return this._cutWorker;
      // 版本号避免浏览器缓存旧检测脚本
      const worker = new Worker('/worker.js?v=3');
      worker.onmessage = (event) => {
        const { top, bottom, requestId } = event.data;
        if (requestId !== this._cutReqId) return;
        const offset = this._cutAbsOffset || 0;
        this.calcData = {
          top: top + offset,
          bottom: bottom + offset,
        };
        this.setOutputImg();
      };
      worker.onerror = () => {
        this.loading = false;
      };
      this._cutWorker = worker;
      return worker;
    },
    loadSourceImage() {
      return new Promise((resolve, reject) => {
        if (
          this._sourceImg &&
          this._sourceImg.src === this.imgBaseUrl &&
          this._sourceImg.complete
        ) {
          resolve(this._sourceImg);
          return;
        }
        const img = new Image();
        img.onload = () => {
          this._sourceImg = img;
          resolve(img);
        };
        img.onerror = reject;
        img.src = this.imgBaseUrl;
      });
    },
    afterCropGesture() {
      if (!this.imgBaseUrl || !this.previewImgHeight) return;
      this.handleCut();
    },
    handleLineDown(e, type) {
      this.isMove = true;

      const isN =
        type.indexOf('n') > -1 ||
        type.indexOf('ne') > -1 ||
        type.indexOf('nw') > -1;
      const isS =
        type.indexOf('s') > -1 ||
        type.indexOf('se') > -1 ||
        type.indexOf('sw') > -1;
      const isW =
        type.indexOf('w') > -1 ||
        type.indexOf('nw') > -1 ||
        type.indexOf('sw') > -1;
      const isE =
        type.indexOf('e') > -1 ||
        type.indexOf('ne') > -1 ||
        type.indexOf('se') > -1;

      const vm = this;
      let downX = 'clientX' in e ? e.clientX : e.touches[0].clientX,
        downY = 'clientY' in e ? e.clientY : e.touches[0].clientY;

      window.addEventListener('mousemove', handleLineMove);
      window.addEventListener('mouseup', handleLineUp);
      window.addEventListener('touchmove', handleLineMove, { passive: false });
      window.addEventListener('touchend', handleLineUp);
      const pre_moveElHeight = vm.moveElHeight;
      const pre_moveElWidth = vm.moveElWidth;
      const pre_translateX = vm.translateX;
      const pre_translateY = vm.translateY;
      function handleLineMove(e) {
        if (e.cancelable) e.preventDefault();
        let nowX = 0;
        let nowY = 0;
        if (e) {
          nowX = 'clientX' in e ? e.clientX : e.touches[0].clientX;
          nowY = 'clientY' in e ? e.clientY : e.touches[0].clientY;
        }
        let deltaX = nowX - downX;
        let deltaY = nowY - downY;

        if (isE) {
          let _res = Math.max(pre_moveElWidth + deltaX, 1);
          _res = Math.min(_res, vm.previewImgWidth - vm.translateX);
          vm.moveElWidth = _res;
        }
        if (isS) {
          let _res = Math.max(pre_moveElHeight + deltaY, 1);
          _res = Math.min(_res, vm.previewImgHeight - vm.translateY);
          vm.moveElHeight = _res;
        }
        if (isW) {
          if (pre_translateX + deltaX >= 0 && deltaX < pre_moveElWidth) {
            vm.translateX = Math.max(pre_translateX + deltaX, 0);
            if (pre_moveElWidth - deltaX < 1) {
              vm.moveElWidth = 1;
            } else {
              vm.moveElWidth = Math.max(pre_moveElWidth - deltaX, 1);
            }
          }
        }
        if (isN) {
          if (pre_translateY + deltaY >= 0 && deltaY < pre_moveElHeight) {
            vm.translateY = Math.max(pre_translateY + deltaY, 0);
            if (pre_moveElHeight - deltaY < 1) {
              vm.moveElHeight = 1;
            } else {
              vm.moveElHeight = Math.max(pre_moveElHeight - deltaY, 1);
            }
          }
        }
      }
      function handleLineUp() {
        vm.isMove = false;
        window.removeEventListener('mousemove', handleLineMove);
        window.removeEventListener('mouseup', handleLineUp);
        window.removeEventListener('touchmove', handleLineMove);
        window.removeEventListener('touchend', handleLineUp);
        vm.afterCropGesture();
      }
    },
    handleMoveEl(e) {
      const vm = this;
      vm.isMove = true;
      window.addEventListener('mousemove', moveCrop);
      window.addEventListener('mouseup', leaveCrop);
      window.addEventListener('touchmove', moveCrop, { passive: false });
      window.addEventListener('touchend', leaveCrop);
      let downX = 'clientX' in e ? e.clientX : e.touches[0].clientX,
        downY = 'clientY' in e ? e.clientY : e.touches[0].clientY;
      const pre_translateX = vm.translateX;
      const pre_translateY = vm.translateY;
      function moveCrop(e) {
        let nowX = 0;
        let nowY = 0;
        if (e) {
          if (e.cancelable) e.preventDefault();
          nowX = 'clientX' in e ? e.clientX : e.touches[0].clientX;
          nowY = 'clientY' in e ? e.clientY : e.touches[0].clientY;
        }

        let newX = Math.max(pre_translateX + nowX - downX, 0);
        let newY = Math.max(pre_translateY + nowY - downY, 0);

        if (newX > vm.previewImgWidth - vm.moveElWidth) {
          newX = vm.previewImgWidth - vm.moveElWidth;
        }
        if (newY > vm.previewImgHeight - vm.moveElHeight) {
          newY = vm.previewImgHeight - vm.moveElHeight;
        }
        vm.translateX = newX;
        vm.translateY = newY;
      }
      function leaveCrop() {
        vm.isMove = false;
        window.removeEventListener('mousemove', moveCrop);
        window.removeEventListener('mouseup', leaveCrop);
        window.removeEventListener('touchmove', moveCrop);
        window.removeEventListener('touchend', leaveCrop);
        vm.afterCropGesture();
      }
    },

    fileChange(e) {
      const [file] = e.target.files || [];
      if (!file) return;
      this.loadFile(file);
      e.target.value = '';
    },
    loadFile(file) {
      this.resetState(false);
      this.sourceFileSize = file.size || 0;
      this.sourceMime = file.type || '';
      const reader = new FileReader();
      reader.readAsDataURL(file);
      const vm = this;

      reader.onload = () => {
        this.imgBaseUrl = reader.result;

        this.$nextTick(() => {
          const previewImg = document.querySelector('.preview-img');
          if (!previewImg) return;
          const applySize = () => {
            const rect = previewImg.getBoundingClientRect();
            const width = Math.max(1, Math.round(rect.width) || previewImg.width);
            const height = Math.max(
              1,
              Math.round(rect.height) || previewImg.height,
            );
            vm.previewImgWidth = vm.moveElWidth = width;
            vm.previewImgHeight = vm.moveElHeight = height;
            vm.translateX = 0;
            vm.translateY = 0;
            vm.handleCut();
          };
          previewImg.onload = () => {
            requestAnimationFrame(applySize);
          };
          if (previewImg.complete && previewImg.naturalWidth) {
            requestAnimationFrame(applySize);
          }
        });
      };
    },
    async save() {
      if (!this._outputBlob && !this.resultPreviewUrl) {
        return;
      }
      if (this._outputCanvas) {
        await this.refreshEncodedOutput();
      }
      if (!this._outputBlob) return;

      const originText = `${this.sourceWidth}×${this.sourceHeight}，${this.formatBytes(this.sourceFileSize)}`;
      const saveText = `${this.outputWidth}×${this.outputHeight}，${this.formatBytes(this.outputFileSize)}（${this.outputExtLabel}）`;
      try {
        await ElMessageBox.confirm(
          `<div style="line-height:1.7">
            <div><b>原图</b>：${originText}</div>
            <div><b>即将保存</b>：${saveText}</div>
            ${this.sizeSavedLabel ? `<div style="margin-top:8px;opacity:.85">${this.sizeSavedLabel}</div>` : ''}
          </div>`,
          '确认保存',
          {
            confirmButtonText: '下载',
            cancelButtonText: '取消',
            type: 'info',
            dangerouslyUseHTMLString: true,
          },
        );
      } catch {
        return;
      }
      const url = URL.createObjectURL(this._outputBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${Date.now()}.${this.mimeToExt(this.outputMime)}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    async setOutputImg() {
      if (
        this.calcData.top == null ||
        this.calcData.bottom == null ||
        !this.imgBaseUrl
      ) {
        this.loading = false;
        return;
      }
      try {
        const img = await this.loadSourceImage();
        this.sourceWidth = img.naturalWidth || img.width;
        this.sourceHeight = img.naturalHeight || img.height;
        const { width } = img;
        let top = this.calcData.top + this.customTop;
        let bottom = this.calcData.bottom - this.customBottom;

        top = Math.max(0, Math.min(img.height - 1, top));
        bottom = Math.max(top + 1, Math.min(img.height, bottom));

        const cropH = bottom - top;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = cropH;
        this.outputWidth = width;
        this.outputHeight = cropH;

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, top, width, cropH, 0, 0, width, cropH);

        this._outputCanvas = canvas;
        await this.refreshEncodedOutput();
      } finally {
        this.loading = false;
      }
    },
    async handleCut() {
      if (!this.imgBaseUrl || !this.previewImgHeight) {
        return;
      }
      this.loading = true;
      this._cutReqId += 1;
      const requestId = this._cutReqId;

      try {
        const img = await this.loadSourceImage();
        const { width, height } = img;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        let start = Math.floor(
          (this.translateY * height) / this.previewImgHeight,
        );
        let end = Math.ceil(
          ((this.translateY + this.moveElHeight) * height) /
          this.previewImgHeight,
        );
        start = Math.max(0, Math.min(height - 1, start));
        end = Math.max(start + 1, Math.min(height, end));

        const imageData = ctx.getImageData(0, start, width, end - start);
        const worker = this.getCutWorker();

        worker.postMessage(
          {
            buffer: imageData.data.buffer,
            width,
            height: end - start,
            start: 0,
            end: end - start,
            requestId,
          },
          [imageData.data.buffer],
        );

        this._cutAbsOffset = start;
      } catch (e) {
        console.error(e);
        this.loading = false;
      }
    },
    handleCustom() {
      if (this.calcData.top == null || this.calcData.bottom == null) return;
      this.loading = true;
      this.setOutputImg();
    },
    resetState(clearImage = true) {
      this._skipCustomWatch = true;
      this.customTop = 0;
      this.customBottom = 0;
      this.calcData = {};
      this.outputWidth = 0;
      this.outputHeight = 0;
      this.outputFileSize = 0;
      this.outputMime = 'image/png';
      this.sourceWidth = 0;
      this.sourceHeight = 0;
      this.sourceFileSize = 0;
      this.sourceMime = '';
      this.translateX = 0;
      this.translateY = 0;
      this._cutReqId += 1;
      this._outputCanvas = null;
      this._outputBlob = null;
      this.revokeOutputUrl();
      this._sourceImg = null;
      this.previewDialogVisible = false;
      if (clearImage) {
        this.imgBaseUrl = '';
      }
      this.$nextTick(() => {
        this._skipCustomWatch = false;
      });
    },
    reset() {
      this.resetState(true);
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = '';
      }
    },
  },
};
</script>
<style scoped>
.bg-container {
  position: relative;
  touch-action: none;
  box-sizing: border-box;
}

.bg-container.is-empty {
  width: 100%;
  aspect-ratio: 1;
  min-height: 240px;
  max-height: 420px;
}

.bg-container.has-image {
  width: 100%;
  height: auto;
  min-height: 0;
  padding: 8px;
  overflow: visible;
}

.px-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  user-select: none;
  background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQAQMAAAAlPW0iAAAAA3NCSVQICAjb4U/gAAAABlBMVEXMzMz////TjRV2AAAACXBIWXMAAArrAAAK6wGCiw1aAAAAHHRFWHRTb2Z0d2FyZQBBZG9iZSBGaXJld29ya3MgQ1M26LyyjAAAABFJREFUCJlj+M/AgBVhF/0PAH6/D/HkDxOGAAAAAElFTkSuQmCC');
  opacity: 0.55;
}

.mask-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  background-color: rgba(0, 0, 0, 0.35);
  pointer-events: none;
  user-select: none;
}

.preview-container {
  position: relative;
  z-index: 1;
  max-width: 100%;
  line-height: 0;
  touch-action: none;
}

.preview-container.has-img {
  display: inline-block;
  max-width: 100%;
}

.preview-img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: min(58vh, 640px);
  object-fit: contain;
  user-select: none;
  pointer-events: none;
}

.cut-wrapper {
  position: absolute;
  inset: 0;
  user-select: none;
}

.cropper-crop-box {
  position: absolute;
  top: 0;
  left: 0;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.45);
  outline: 1px solid rgba(59, 130, 246, 0.9);
}

.cropper-face {
  position: absolute;
  inset: 0;
  background-color: rgba(255, 255, 255, 0.12);
  cursor: move;
}

.crop-info {
  position: absolute;
  left: 0;
  bottom: -24px;
  z-index: 2;
  min-width: 72px;
  padding: 0 6px;
  border-radius: 4px;
  background-color: rgba(15, 23, 42, 0.85);
  color: #fff;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  line-height: 20px;
  text-align: center;
}

.crop-line {
  position: absolute;
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0.1;
}

.line-n {
  top: -3px;
  left: 0;
  height: 5px;
  cursor: n-resize;
}

.line-w {
  top: 0;
  left: -3px;
  width: 5px;
  cursor: w-resize;
}

.line-s {
  bottom: -3px;
  left: 0;
  height: 5px;
  cursor: s-resize;
}

.line-e {
  top: 0;
  right: -3px;
  width: 5px;
  cursor: e-resize;
}

.crop-point {
  position: absolute;
  width: 10px;
  height: 10px;
  border: 2px solid #fff;
  border-radius: 100%;
  background-color: #3b82f6;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
}

.point1 {
  top: -5px;
  left: -5px;
  cursor: nw-resize;
}

.point2 {
  top: -5px;
  left: 50%;
  margin-left: -5px;
  cursor: n-resize;
}

.point3 {
  top: -5px;
  right: -5px;
  cursor: ne-resize;
}

.point4 {
  top: 50%;
  left: -5px;
  margin-top: -5px;
  cursor: w-resize;
}

.point5 {
  top: 50%;
  right: -5px;
  margin-top: -5px;
  cursor: e-resize;
}

.point6 {
  bottom: -5px;
  left: -5px;
  cursor: sw-resize;
}

.point7 {
  bottom: -5px;
  left: 50%;
  margin-left: -5px;
  cursor: s-resize;
}

.point8 {
  bottom: -5px;
  right: -5px;
  cursor: se-resize;
}

.result-img-container :deep(img),
.result-img-container img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
}

.pipeline-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.pipeline-step {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 10px;
  align-items: stretch;
}

.pipeline-rail {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pipeline-dot {
  z-index: 1;
  display: flex;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 1.5px solid color-mix(in oklab, var(--color-base-content) 25%, transparent);
  background: var(--color-base-100);
  color: color-mix(in oklab, var(--color-base-content) 55%, transparent);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}

.pipeline-line {
  width: 2px;
  flex: 1;
  min-height: 12px;
  margin: 4px 0 2px;
  border-radius: 9999px;
  background: color-mix(in oklab, var(--color-base-content) 14%, transparent);
}

.pipeline-body {
  min-width: 0;
  padding-bottom: 16px;
}

.pipeline-step.is-last .pipeline-body {
  padding-bottom: 0;
}

.pipeline-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.pipeline-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-base-content);
}

.pipeline-hint {
  font-size: 11px;
  color: color-mix(in oklab, var(--color-base-content) 45%, transparent);
}

.pipeline-step.is-active .pipeline-dot {
  border-color: var(--color-primary);
  background: color-mix(in oklab, var(--color-primary) 18%, transparent);
  color: var(--color-primary);
}

.pipeline-step.is-done .pipeline-dot {
  border-color: var(--color-success);
  background: color-mix(in oklab, var(--color-success) 18%, transparent);
  color: var(--color-success);
}

.pipeline-step.is-done .pipeline-line {
  background: color-mix(in oklab, var(--color-success) 45%, transparent);
}

.pipeline-step.is-locked .pipeline-body {
  opacity: 0.55;
}

.pipeline-step.is-locked .pipeline-title {
  color: color-mix(in oklab, var(--color-base-content) 65%, transparent);
}

.cut-preview-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: min(60vh, 520px);
  max-height: min(78vh, 820px);
  padding: 16px;
  overflow: auto;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.cut-preview-img {
  display: block;
  max-width: 100%;
  max-height: min(72vh, 760px);
  width: auto;
  height: auto;
  object-fit: contain;
}

/* 自定义步进器：− 值 +，只能点按钮 */
.stepper {
  display: inline-flex;
  align-items: stretch;
  width: 100%;
  height: 32px;
  border: 1px solid color-mix(in oklab, var(--color-base-content) 14%, transparent);
  border-radius: 8px;
  background: color-mix(in oklab, var(--color-base-content) 3%, transparent);
  overflow: hidden;
}

.stepper__btn {
  width: 32px;
  flex: none;
  border: 0;
  background: color-mix(in oklab, var(--color-base-content) 6%, transparent);
  color: color-mix(in oklab, var(--color-base-content) 78%, transparent);
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  font-family: inherit;
  cursor: pointer;
  user-select: none;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.stepper__btn:hover:not(:disabled) {
  color: var(--color-primary);
  background: color-mix(in oklab, var(--color-primary) 12%, transparent);
}

.stepper__btn:active:not(:disabled) {
  background: color-mix(in oklab, var(--color-primary) 18%, transparent);
}

.stepper__btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.stepper__btn--minus {
  border-right: 1px solid color-mix(in oklab, var(--color-base-content) 14%, transparent);
}

.stepper__btn--plus {
  border-left: 1px solid color-mix(in oklab, var(--color-base-content) 14%, transparent);
}

.stepper__val {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-base-content);
  font-variant-numeric: tabular-nums;
  cursor: default;
  user-select: none;
}

@media screen and (max-width: 640px) {
  .preview-img {
    max-height: min(48vh, 420px);
  }

  .crop-point {
    width: 18px;
    height: 18px;
  }

  .point1 {
    top: -9px;
    left: -9px;
  }

  .point2,
  .point4,
  .point5,
  .point7 {
    display: none;
  }

  .point3 {
    top: -9px;
    right: -9px;
  }

  .point6 {
    bottom: -9px;
    left: -9px;
  }

  .point8 {
    bottom: -9px;
    right: -9px;
  }
}

@media screen and (min-width: 1024px) {
  .preview-img {
    max-height: min(70vh, 720px);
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
.mac-home .cut-content {
  --color-base-content: var(--mac-text);
  --color-primary: var(--mac-accent);
  --color-primary-content: #ffffff;
  --color-success: #30d158;
  --color-success-content: #ffffff;
  --color-base-100: #1a1a22;
  --color-base-200: #24242e;
  --color-base-300: #2e2e3a;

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

.mac-home .cut-content > * {
  flex: none;
}

.mac-home .cut-content::-webkit-scrollbar {
  width: 9px;
}

.mac-home .cut-content::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-text) 24%, transparent);
  background-clip: padding-box;
}

:global(html[data-theme='light'] .mac-home) .cut-content {
  --color-base-100: #ffffff;
  --color-base-200: #f4f4f7;
  --color-base-300: #e8e8ee;
}

.mac-home .cut-head {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 4px;
}

.mac-home .cut-title {
  margin: 0;
  color: var(--mac-text);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.mac-home .cut-subtitle {
  margin: 0;
  color: var(--mac-text-dim);
  font-size: 12px;
}

.mac-home .cut-content .bg-container {
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
}

.mac-home .cut-content .bg-container.is-empty {
  height: clamp(240px, 40vh, 320px);
  min-height: 240px;
  max-height: none;
  aspect-ratio: auto;
}

.mac-home .cut-content .bg-container.is-empty .px-bg {
  display: none;
}

.mac-home .cut-content .bg-container.has-image .px-bg {
  opacity: 0.18;
}

.mac-home .cut-content .upload-zone {
  border-radius: 10px;
}

.mac-home .cut-content .upload-zone:hover {
  border-color: color-mix(in oklab, var(--mac-accent) 55%, transparent) !important;
  background: var(--mac-hover) !important;
}

.mac-home .cut-content .pipeline.tool-panel {
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
}

.mac-home .cut-content :deep(.btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 30px;
  min-height: 30px;
  padding: 0 12px;
  border: 1px solid var(--mac-border);
  border-radius: 7px;
  background: var(--mac-hover);
  color: var(--mac-text);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  text-transform: none;
  box-shadow: none !important;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    transform 0.1s ease,
    opacity 0.15s ease;
}

.mac-home .cut-content :deep(.btn:hover:not(:disabled):not(.btn-primary):not(.btn-success)) {
  color: var(--mac-text);
  background: var(--mac-hover-strong);
  border-color: var(--mac-border);
  transform: none;
}

.mac-home .cut-content :deep(.btn:active:not(:disabled)) {
  transform: scale(0.97);
}

.mac-home .cut-content :deep(.btn:disabled) {
  opacity: 0.38;
}

.mac-home .cut-content :deep(.btn-primary) {
  color: #fff;
  border-color: transparent;
  background: var(--mac-accent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24) !important;
}

.mac-home .cut-content :deep(.btn-primary:hover) {
  color: #fff;
  background: var(--mac-accent);
  filter: brightness(1.08);
  border-color: transparent;
}

.mac-home .cut-content :deep(.btn-success) {
  color: #fff;
  border-color: transparent;
  background: #30d158;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24) !important;
}

.mac-home .cut-content :deep(.btn-success:hover) {
  color: #fff;
  background: #30d158;
  filter: brightness(1.08);
}

.mac-home .cut-content :deep(.btn-ghost) {
  border-color: transparent;
  background: transparent;
}

.mac-home .cut-content :deep(.btn-ghost.border) {
  border-color: var(--mac-border);
}

.mac-home .cut-content :deep(.btn-xs) {
  height: 24px;
  min-height: 24px;
  padding: 0 8px;
  font-size: 11.5px;
  border-radius: 6px;
}

.mac-home .cut-content :deep(.btn-sm) {
  height: 28px;
  min-height: 28px;
  font-size: 12px;
}

.mac-home .cut-content :deep(.peer:checked + .btn) {
  color: #fff;
  border-color: transparent;
  background: var(--mac-accent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24) !important;
}

.mac-home .cut-content :deep(.textarea),
.mac-home .cut-content :deep(.input),
.mac-home .cut-content :deep(.select) {
  border: 1px solid var(--mac-hairline);
  border-radius: 7px;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
  font-family: inherit;
  font-size: 12px;
  box-shadow: none;
  outline: none;
}

.mac-home .cut-content :deep(.textarea:focus),
.mac-home .cut-content :deep(.input:focus),
.mac-home .cut-content :deep(.select:focus) {
  border-color: color-mix(in oklab, var(--mac-accent) 70%, transparent);
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.mac-home .cut-content :deep(.range) {
  accent-color: var(--mac-accent);
}

.mac-home .cut-content :deep(.text-error) {
  color: var(--mac-danger) !important;
}

.mac-home .cut-content :deep(.stepper) {
  border-color: var(--mac-border);
  border-radius: 8px;
  background: var(--mac-hover);
}

.mac-home .cut-content :deep(.stepper__btn) {
  background: var(--mac-hover);
  color: var(--mac-text);
}

.mac-home .cut-content :deep(.stepper__btn:hover:not(:disabled)) {
  color: var(--mac-accent);
  background: var(--mac-hover-strong);
}

.mac-home .cut-content :deep(.stepper__btn--minus),
.mac-home .cut-content :deep(.stepper__btn--plus) {
  border-color: var(--mac-border);
}

.mac-home .cut-content :deep(.pipeline-dot) {
  background: var(--mac-window);
}
</style>

<style>
/* append-to-body 弹窗样式 */
.cut-preview-dialog .el-dialog__body {
  padding-top: 8px;
  padding-bottom: 12px;
}

.cut-preview-dialog .cut-preview-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: min(60vh, 520px);
  max-height: min(78vh, 820px);
  padding: 16px;
  overflow: auto;
  background: #ffffff !important;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.cut-preview-dialog .cut-preview-img {
  display: block;
  max-width: 100%;
  max-height: min(72vh, 760px);
  width: auto;
  height: auto;
  object-fit: contain;
}
</style>

<style>
/* macOS 风格：预览弹窗 */
.cut-preview-dialog.el-dialog {
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 14px;
  background: rgba(30, 30, 38, 0.94);
  color: #ffffff;
  -webkit-backdrop-filter: blur(30px) saturate(160%);
  backdrop-filter: blur(30px) saturate(160%);
  box-shadow: 0 30px 70px -24px rgba(0, 0, 0, 0.6);
}

html[data-theme='light'] .cut-preview-dialog.el-dialog {
  border-color: rgba(0, 0, 0, 0.1);
  background: rgba(250, 250, 252, 0.97);
  color: #1d1d1f;
}

.cut-preview-dialog .el-dialog__title {
  color: inherit;
  font-size: 15px;
  font-weight: 600;
}

.cut-preview-dialog .el-dialog__header {
  border-bottom: none;
  margin-right: 0;
  padding-bottom: 0.5rem;
}

.cut-preview-dialog .el-dialog__footer {
  border-top: none;
  padding-top: 0.5rem;
}

.cut-preview-dialog .el-dialog__headerbtn .el-dialog__close {
  color: inherit;
  opacity: 0.6;
}

.cut-preview-dialog .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  min-height: 30px;
  padding: 0 12px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 500;
  box-shadow: none !important;
}

html[data-theme='light'] .cut-preview-dialog .btn {
  border-color: rgba(0, 0, 0, 0.1);
  background: rgba(0, 0, 0, 0.055);
  color: #1d1d1f;
}

.cut-preview-dialog .btn-ghost {
  background: transparent;
}

.cut-preview-dialog .btn-success {
  border-color: transparent;
  background: #248a3d;
  color: #ffffff;
}
</style>