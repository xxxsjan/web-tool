<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">访达</span>
        <nav class="menubar__menus" aria-label="菜单">
          <span>文件</span>
          <span>编辑</span>
          <span>显示</span>
          <span>前往</span>
          <span>窗口</span>
          <span>帮助</span>
        </nav>
      </div>

      <div class="menubar__right">
        <NuxtLink to="/classic" class="menubar__classic">经典版</NuxtLink>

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
      <!-- Finder 风格窗口 -->
      <section
        v-show="!minimized"
        ref="windowRef"
        class="finder"
        :class="{
          'finder--max': maximized,
          'finder--dragging': dragging,
        }"
        :style="{ '--win-x': `${winX}px`, '--win-y': `${winY}px` }"
        aria-label="工具窗口"
      >
        <div
          class="finder__bar"
          @pointerdown="onBarPointerDown"
          @pointermove="onBarPointerMove"
          @pointerup="onBarPointerUp"
          @pointercancel="onBarPointerUp"
        >
          <div class="traffic" data-no-drag>
            <button
              type="button"
              class="traffic__btn traffic__btn--red"
              title="还原窗口"
              aria-label="还原窗口"
              @click="resetWindow"
            />
            <button
              type="button"
              class="traffic__btn traffic__btn--yellow"
              title="最小化"
              aria-label="最小化"
              @click="minimized = true"
            />
            <button
              type="button"
              class="traffic__btn traffic__btn--green"
              :title="maximized ? '还原大小' : '最大化'"
              :aria-label="maximized ? '还原大小' : '最大化'"
              @click="toggleMaximize"
            />
          </div>

          <div class="nav-arrows" aria-hidden="true" data-no-drag>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14.5 6L8.5 12l6 6" />
            </svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9.5 6l6 6-6 6" />
            </svg>
          </div>

          <div class="finder__title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" fill="rgba(125,180,255,.28)" />
            </svg>
            <span>工具</span>
          </div>

          <div class="finder__tools" data-no-drag>
            <label class="finder-search">
              <svg
                class="finder-search__icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4.5 4.5" />
              </svg>
              <input
                ref="searchInputRef"
                v-model="query"
                class="finder-search__input"
                type="search"
                placeholder="搜索"
                aria-label="搜索工具"
                autocomplete="off"
                @keydown="onSearchKeydown"
              />
              <button
                v-if="query"
                type="button"
                class="finder-search__clear"
                aria-label="清空搜索"
                @click="query = ''"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
                  <path d="M7 7l10 10M17 7L7 17" />
                </svg>
              </button>
            </label>
          </div>
        </div>

        <div class="finder__body">
          <!-- 侧边栏分类 -->
          <aside class="sidebar">
            <p class="sidebar__title">个人收藏</p>
            <nav class="sidebar__list" aria-label="工具分类">
              <button
                v-for="cat in categories"
                :key="cat.key"
                type="button"
                class="side-item"
                :class="{ 'side-item--active': !keyword && activeCategory === cat.key }"
                @click="selectCategory(cat.key)"
              >
                <span class="side-item__icon" v-html="cat.icon" aria-hidden="true" />
                <span class="side-item__name">{{ cat.name }}</span>
                <span class="side-item__count">{{ cat.list.length }}</span>
              </button>
            </nav>
          </aside>

          <!-- 工具图标区 -->
          <section class="finder__content">
            <div class="finder__head">
              <h1>{{ contentTitle }}</h1>
              <span class="finder__count">{{ visibleTools.length }} 个项目</span>
            </div>

            <div v-if="visibleTools.length" class="app-grid">
              <div
                v-for="(item, index) in visibleTools"
                :key="item.path"
                class="app"
                :style="{ '--i': index }"
              >
                <button
                  type="button"
                  class="app__main"
                  :title="item.title"
                  :aria-label="nameOf(item)"
                  @click="goTool(item.path)"
                >
                  <span class="app__icon" :style="iconStyle(item.path)">
                    <span class="app__glyph" v-html="iconSvg(item.path)" aria-hidden="true" />
                  </span>
                  <span class="app__name">{{ nameOf(item) }}</span>
                </button>

                <button
                  v-if="opensInNewTab(item.path)"
                  type="button"
                  class="app__newtab"
                  :title="`在新标签页打开「${nameOf(item)}」`"
                  :aria-label="`在新标签页打开${nameOf(item)}`"
                  @click="goTool(item.path, { newTab: true })"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 4h6v6" />
                    <path d="M20 4l-9 9" />
                    <path d="M18 13.5V18a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18V7a1.5 1.5 0 0 1 1.5-1.5H10" />
                  </svg>
                </button>
              </div>
            </div>

            <p v-else class="empty">没有匹配「{{ query.trim() }}」的工具</p>
          </section>
        </div>
      </section>

      <!-- 最小化后的桌面恢复图标 -->
      <button
        v-if="minimized"
        type="button"
        class="desktop-restore"
        aria-label="恢复工具窗口"
        @click="minimized = false"
      >
        <span class="desktop-restore__icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" fill="rgba(255,255,255,.22)" />
          </svg>
        </span>
        <span class="desktop-restore__name">工具</span>
      </button>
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
        <button
          v-if="minimized"
          type="button"
          class="dock__item"
          data-label="工具"
          title="恢复工具窗口"
          aria-label="恢复工具窗口"
          @click="minimized = false"
        >
          <span class="dock__win" aria-hidden="true">
            <i /><i /><i />
          </span>
        </button>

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
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useDockTools } from '~/composables/useDockTools';
import { useToolNav, type ToolNavItem } from '~/composables/useToolNav';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  title: '工具',
  layout: false,
});

const { groupedTools, goTool, opensInNewTab } = useToolNav();
const themeStore = useThemeStore();
const { isDark } = storeToRefs(themeStore);
const { toggleTheme } = themeStore;

/* ———————— 工具排序与命名（与经典主页保持一致） ———————— */
const preferredOrder = [
  '/whiteboard',
  '/preview-html',
  '/github-image-host',
  '/svg-preview',
  '/text-editor',
  '/qr-reader',
  '/image-matting',
  '/pintu',
  '/text-to-speech',
  '/image-convert',
  '/cut-image',
  '/gptsovits',
  '/to-audio',
  '/dy-download',
  '/dy-emoji',
  '/dy-url',
  '/ikun-keyboard',
];

const orderOf = (path: string) => {
  const index = preferredOrder.indexOf(path);
  return index < 0 ? preferredOrder.length : index;
};

const toolNames: Record<string, string> = {
  '/whiteboard': 'Excalidraw',
  '/preview-html': 'HTML 预览',
  '/github-image-host': 'Git 图床',
  '/svg-preview': 'SVG 预览',
  '/text-editor': '文本编辑',
  '/qr-reader': '二维码识别',
  '/image-matting': '在线抠图',
  '/pintu': '拼图工坊',
  '/text-to-speech': '文本转语音',
  '/image-convert': '图片转换',
  '/cut-image': '图片去黑边',
  '/gptsovits': 'GPT-SoVITS',
  '/to-audio': '视频转音频',
  '/dy-download': '无水印下载',
  '/dy-emoji': '抖音 Emoji',
  '/dy-url': '抖音转链',
  '/ikun-keyboard': 'IKUN 键盘',
};

const nameOf = (item: ToolNavItem) => toolNames[item.path] ?? item.label;

/** 图标底板渐变色（左上 → 右下） */
const iconStyle = (path: string): Record<string, string> => {
  const icon = getTabletToolIcon(path);
  return { '--icon-a': icon.from, '--icon-b': icon.to };
};

/** 图标内的白色语义符号 */
const iconSvg = (path: string) => getTabletToolIcon(path).svg;

/* ———————— 侧边栏分类 ———————— */
const sideIcons = {
  all: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>`,
  group: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  media: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2.6"/><circle cx="8.4" cy="9.4" r="1.4"/><path d="M4.6 16.4l4.4-4.4 3 3 2.8-3 4.6 4.6"/></svg>`,
  douyin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4.5v9.8a3.7 3.7 0 1 1-3-3.64"/><path d="M14 4.5c.5 2 1.9 3.4 4.2 3.7"/></svg>`,
  fun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><circle cx="9" cy="10" r="1.15" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1.15" fill="currentColor" stroke="none"/><path d="M8.3 14c1 1.7 2.2 2.5 3.7 2.5s2.7-.8 3.7-2.5"/></svg>`,
};

const groupOrder = ['工具', '媒体类', '抖音类', '娱乐类'];

const groupIcons: Record<string, string> = {
  工具: sideIcons.group,
  媒体类: sideIcons.media,
  抖音类: sideIcons.douyin,
  娱乐类: sideIcons.fun,
};

type Category = {
  key: string;
  name: string;
  icon: string;
  list: ToolNavItem[];
};

const categories = computed<Category[]>(() => {
  const weight = (name: string) => {
    const index = groupOrder.indexOf(name);
    return index < 0 ? groupOrder.length : index;
  };
  const sortedGroups = [...groupedTools.value].sort(
    (a, b) => weight(a.group) - weight(b.group),
  );
  const sortList = (list: ToolNavItem[]) =>
    [...list].sort((a, b) => orderOf(a.path) - orderOf(b.path));

  const allList = sortList(sortedGroups.flatMap(group => group.list));
  const result: Category[] = [
    { key: 'all', name: '全部工具', icon: sideIcons.all, list: allList },
  ];

  for (const group of sortedGroups) {
    result.push({
      key: group.group,
      name: group.group,
      icon: groupIcons[group.group] ?? sideIcons.group,
      list: sortList(group.list),
    });
  }

  return result;
});

const allTools = computed(() => categories.value[0]?.list ?? []);

const activeCategory = ref('all');

const selectCategory = (key: string) => {
  activeCategory.value = key;
  query.value = '';
};

const activeCategoryInfo = computed(
  () =>
    categories.value.find(cat => cat.key === activeCategory.value) ??
    categories.value[0],
);

/* ———————— 搜索 ———————— */
const query = ref('');
const searchInputRef = ref<HTMLInputElement | null>(null);
const keyword = computed(() => query.value.trim().toLowerCase());

const visibleTools = computed(() => {
  if (!keyword.value) return activeCategoryInfo.value?.list ?? [];
  return allTools.value.filter(item => {
    const text = `${nameOf(item)} ${item.label}`.toLowerCase();
    return text.includes(keyword.value);
  });
});

const contentTitle = computed(() =>
  keyword.value
    ? `搜索“${query.value.trim()}”`
    : activeCategoryInfo.value?.name ?? '工具',
);

const onSearchKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    query.value = '';
    searchInputRef.value?.blur();
  }
};

/* ———————— 底部 Dock 快捷区（按使用次数自动排序） ———————— */
const { dockTools } = useDockTools();

/* ———————— 窗口拖拽 / 最大化 / 最小化 ———————— */
const windowRef = ref<HTMLElement | null>(null);
const winX = ref(0);
const winY = ref(0);
const maximized = ref(false);
const minimized = ref(false);
const dragging = ref(false);

let barDrag: {
  pointerId: number;
  startX: number;
  startY: number;
  baseLeft: number;
  baseTop: number;
  baseWinX: number;
  baseWinY: number;
  width: number;
  height: number;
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
    height: rect.height,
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

const resetWindow = () => {
  winX.value = 0;
  winY.value = 0;
  maximized.value = false;
  minimized.value = false;
  query.value = '';
  activeCategory.value = 'all';
};

const toggleMaximize = () => {
  maximized.value = !maximized.value;
  if (maximized.value) {
    winX.value = 0;
    winY.value = 0;
  }
};

const onResize = () => {
  winX.value = 0;
  winY.value = 0;
};

/* ———————— 菜单栏时钟 ———————— */
const clock = ref('');
const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
let clockTimer = 0;

const updateClock = () => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  clock.value = `${now.getMonth() + 1}月${now.getDate()}日 ${weekdays[now.getDay()]} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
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

<style scoped>
/* ———————————— 主题变量 ———————————— */
.mac-home {
  --mac-text: #ffffff;
  --mac-text-dim: rgba(255, 255, 255, 0.62);
  --mac-hairline: rgba(255, 255, 255, 0.1);
  --mac-border: rgba(255, 255, 255, 0.16);
  --mac-glass: rgba(28, 28, 34, 0.6);
  --mac-window: rgba(30, 30, 38, 0.76);
  --mac-sidebar: rgba(255, 255, 255, 0.04);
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
  --mac-font: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;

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
  --mac-window: rgba(250, 250, 252, 0.84);
  --mac-sidebar: rgba(0, 0, 0, 0.025);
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

.menubar__classic {
  padding: 3px 9px;
  border-radius: 6px;
  color: var(--mac-text);
  font-size: 12.5px;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.15s ease;
}

.menubar__classic:hover {
  background: var(--mac-hover);
}

.menubar__classic:focus-visible {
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

/* ———————————— Finder 窗口 ———————————— */
.finder {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(1080px, 100%);
  height: min(640px, 100%);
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

.finder--dragging {
  transition: none;
}

.finder--max {
  position: absolute;
  inset: 12px 14px 94px;
  width: auto;
  height: auto;
  max-width: none;
  max-height: none;
  transform: none;
}

/* 标题栏 / 工具栏 */
.finder__bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 14px;
  height: 52px;
  padding: 0 16px;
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

.nav-arrows {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 2px;
  color: color-mix(in oklab, var(--mac-text) 42%, transparent);
}

.nav-arrows svg {
  display: block;
  width: 18px;
  height: 18px;
}

.finder__title {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.finder__title svg {
  display: block;
  width: 18px;
  height: 18px;
  color: #5aa9ff;
}

.finder__tools {
  display: flex;
  flex: 1;
  justify-content: flex-end;
  min-width: 0;
}

.finder-search {
  display: flex;
  align-items: center;
  gap: 6px;
  width: min(220px, 100%);
  height: 30px;
  padding: 0 9px;
  border: 1px solid var(--mac-border);
  border-radius: 8px;
  background: var(--mac-hover);
  color: var(--mac-text);
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    width 0.25s cubic-bezier(0.22, 0.9, 0.3, 1);
}

.finder-search:focus-within {
  width: min(260px, 100%);
  border-color: color-mix(in oklab, var(--mac-accent) 65%, transparent);
  background: var(--mac-hover-strong);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.finder-search__icon {
  flex: none;
  width: 14px;
  height: 14px;
  opacity: 0.6;
}

.finder-search__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--mac-text);
  font-family: inherit;
  font-size: 13px;
  user-select: text;
}

.finder-search__input::placeholder {
  color: var(--mac-text-dim);
  opacity: 1;
}

.finder-search__input::-webkit-search-cancel-button {
  display: none;
}

.finder-search__clear {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--mac-hover-strong);
  color: var(--mac-text);
  cursor: pointer;
}

.finder-search__clear svg {
  width: 9px;
  height: 9px;
}

/* 窗口主体 */
.finder__body {
  display: flex;
  flex: 1;
  min-height: 0;
}

.sidebar {
  display: flex;
  flex: none;
  flex-direction: column;
  width: 196px;
  padding: 12px 10px;
  border-right: 1px solid var(--mac-hairline);
  background: var(--mac-sidebar);
}

.sidebar__title {
  margin: 2px 8px 8px;
  color: var(--mac-text-dim);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.sidebar__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.side-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--mac-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}

.side-item:hover {
  background: var(--mac-hover);
}

.side-item--active {
  background: var(--mac-hover-strong);
}

.side-item:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: -2px;
}

.side-item__icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--mac-accent);
}

.side-item__icon :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

.side-item__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.side-item__count {
  flex: none;
  color: var(--mac-text-dim);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

/* 内容区 */
.finder__content {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 18px 22px 26px;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
}

.finder__content::-webkit-scrollbar {
  width: 9px;
}

.finder__content::-webkit-scrollbar-track {
  background: transparent;
}

.finder__content::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-text) 24%, transparent);
  background-clip: padding-box;
}

.finder__content::-webkit-scrollbar-thumb:hover {
  background: color-mix(in oklab, var(--mac-text) 38%, transparent);
  background-clip: padding-box;
}

.finder__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.finder__head h1 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.finder__count {
  flex: none;
  color: var(--mac-text-dim);
  font-size: 12px;
}

.app-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(106px, 1fr));
  gap: 14px 8px;
}

/* ———————————— 应用图标 ———————————— */
.app {
  --icon-size: 64px;
  --app-pad-top: 10px;

  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  animation: app-in 0.36s cubic-bezier(0.22, 0.9, 0.3, 1.06) both;
  animation-delay: calc(var(--i, 0) * 22ms);
}

@keyframes app-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.94);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.app__main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  padding: var(--app-pad-top) 6px 8px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font-family: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s ease;
}

.app:hover .app__main {
  background: var(--mac-hover);
}

.app__main:active {
  background: var(--mac-hover-strong);
}

.app__main:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: -2px;
}

.app__icon {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--icon-size);
  height: var(--icon-size);
  overflow: hidden;
  border-radius: 23%;
  background: linear-gradient(160deg, var(--icon-a), var(--icon-b));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.36),
    inset 0 -1px 0 rgba(0, 0, 0, 0.12),
    0 0 0 1px rgba(255, 255, 255, 0.14),
    var(--mac-tile-shadow);
  transition:
    transform 0.24s cubic-bezier(0.22, 0.9, 0.3, 1.2),
    filter 0.2s ease;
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

.app:hover .app__icon {
  transform: translateY(-2px) scale(1.04);
  filter: brightness(1.05);
}

.app__main:active .app__icon {
  transform: scale(0.94);
  transition-duration: 0.12s;
}

/* 图标右下角：在新标签页打开 */
.app__newtab {
  position: absolute;
  top: calc(var(--app-pad-top) + var(--icon-size) - 12px);
  left: calc(50% + var(--icon-size) / 2 - 12px);
  z-index: 2;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1px solid var(--mac-border);
  border-radius: 50%;
  background: var(--mac-tip);
  color: var(--mac-text);
  box-shadow: 0 4px 10px -4px var(--mac-shadow);
  cursor: pointer;
  opacity: 0.85;
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  transition:
    opacity 0.15s ease,
    transform 0.15s ease,
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.app:hover .app__newtab,
.app__newtab:focus-visible {
  opacity: 1;
}

.app__newtab:hover {
  border-color: var(--mac-accent);
  background: var(--mac-accent);
  color: #fff;
  transform: scale(1.1);
}

.app__newtab:active {
  transform: scale(0.96);
}

.app__newtab:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: 2px;
}

.app__newtab svg {
  display: block;
  width: 11px;
  height: 11px;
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

.app__name {
  display: -webkit-box;
  max-width: 100%;
  overflow: hidden;
  color: var(--mac-text);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.25;
  letter-spacing: -0.005em;
  text-align: center;
  word-break: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.empty {
  margin: 0;
  padding: 56px 16px;
  color: var(--mac-text-dim);
  font-size: 13px;
  text-align: center;
}

/* 最小化后的桌面图标 */
.desktop-restore {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--mac-text);
  font-family: inherit;
  cursor: pointer;
  transition: background 0.15s ease;
}

.desktop-restore:hover {
  background: var(--mac-hover);
}

.desktop-restore__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(160deg, #3b82f6, #6d28d9);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.4),
    var(--mac-tile-shadow);
  color: #fff;
}

.desktop-restore__icon svg {
  width: 58%;
  height: 58%;
}

.desktop-restore__name {
  font-size: 12.5px;
  font-weight: 500;
  text-shadow: 0 1px 4px var(--mac-shadow);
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

.dock__win {
  display: flex;
  align-items: flex-start;
  gap: 3px;
  width: clamp(44px, 4.6vw, 56px);
  height: clamp(36px, 3.7vw, 44px);
  padding: 6px 5px;
  border-radius: 8px;
  background: linear-gradient(160deg, #3b82f6, #7c3aed);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.4),
    var(--mac-tile-shadow);
  transform-origin: bottom center;
  transition: transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.25);
}

.dock__win i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
}

.dock__item:hover .dock__win {
  transform: translateY(-8px) scale(1.12);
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

  .finder {
    border-radius: 12px;
  }

  .finder--max {
    inset: 8px 8px 88px;
  }

  .finder__bar {
    height: 46px;
    padding: 0 12px;
    gap: 10px;
  }

  .nav-arrows {
    display: none;
  }

  .finder__body {
    flex-direction: column;
  }

  .sidebar {
    flex-direction: row;
    align-items: center;
    width: 100%;
    padding: 8px 10px;
    overflow-x: auto;
    border-right: 0;
    border-bottom: 1px solid var(--mac-hairline);
    scrollbar-width: none;
  }

  .sidebar::-webkit-scrollbar {
    display: none;
  }

  .sidebar__title {
    display: none;
  }

  .sidebar__list {
    flex-direction: row;
    gap: 4px;
  }

  .side-item {
    width: auto;
    height: 28px;
    padding: 0 10px;
  }

  .side-item__count {
    display: none;
  }

  .finder__content {
    padding: 14px 14px 20px;
  }

  .app-grid {
    grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
    gap: 10px 4px;
  }

  .app {
    --icon-size: clamp(52px, 14vw, 64px);
    --app-pad-top: 8px;
  }

  .app__main {
    padding: 8px 4px 6px;
  }

  .app__name {
    font-size: 12px;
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

  .finder__title span {
    display: none;
  }

  .finder-search {
    width: min(150px, 100%);
  }

  .finder-search:focus-within {
    width: min(170px, 100%);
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

  .dock__win {
    width: clamp(40px, 10.8vw, 48px);
    height: clamp(32px, 8.6vw, 38px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app {
    animation: none;
  }

  .app__icon,
  .app__newtab,
  .finder,
  .dock__item .app__icon,
  .dock__win,
  .dock__item::after {
    transition: none;
  }
}
</style>
