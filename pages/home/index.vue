<template>
  <div class="home">
    <header class="topbar">
      <div class="topbar__inner">
        <NuxtLink class="wordmark" to="/home" aria-label="tools 首页">tools</NuxtLink>

        <div class="topbar__actions">
          <input
            v-if="searchOpen"
            ref="searchInput"
            v-model="query"
            class="search-field"
            type="search"
            placeholder="搜索工具…"
            aria-label="搜索工具"
            @keydown.esc="closeSearch"
          />

          <button
            class="icon-btn"
            :class="{ 'is-on': searchOpen }"
            type="button"
            :aria-label="searchOpen ? '关闭搜索' : '搜索工具'"
            :title="searchOpen ? '关闭搜索' : '搜索工具'"
            @click="toggleSearch"
          >
            <svg v-if="!searchOpen" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m16.5 16.5 4 4" />
            </svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <button
            class="icon-btn"
            type="button"
            :aria-label="isDark ? '切换到亮色主题' : '切换到暗色主题'"
            :title="isDark ? '切换到亮色' : '切换到暗色'"
            @click="toggleTheme"
          >
            <el-icon :size="19">
              <Sunny v-if="isDark" />
              <Moon v-else />
            </el-icon>
          </button>

          <a
            class="icon-btn icon-btn--brand"
            href="https://github.com/xxxsjan"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path
                d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"
              />
            </svg>
          </a>
        </div>
      </div>
    </header>

    <main class="home-main">
      <h1 class="sr-only">工具</h1>

      <template v-if="toolList.length">
        <div class="boards">
          <div
            v-for="(column, columnIndex) in columns"
            :key="columnIndex"
            class="board-column"
          >
            <section
              v-for="group in column"
              :key="group.group"
              class="board"
            >
              <div class="board__head">
                <h2>{{ group.group }}</h2>
                <span class="board__count">{{ pad2(group.list.length) }}</span>
              </div>

              <div class="board__grid">
                <button
                  v-for="item in group.list"
                  :key="item.path"
                  class="tile"
                  type="button"
                  :title="item.title"
                  @click="goTool(item.path)"
                >
                  <ToolOutlineIcon
                    solid
                    :name="item.icon"
                    box="w-9 h-9 rounded-[10px]"
                    size="h-[18px] w-[18px]"
                  />
                  <span class="tile__text">
                    <span class="tile__name">{{ nameOf(item) }}</span>
                    <span class="tile__desc">{{ descOf(item) }}</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        </div>

        <p v-if="!visibleGroups.length" class="home-empty">
          没有匹配「{{ query }}」的工具
        </p>

        
      </template>

      <p v-else class="home-empty">暂无已注册工具</p>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { Moon, Sunny } from '@element-plus/icons-vue';
import { useThemeStore } from '~/stores/theme';
import { useToolNav, type ToolNavItem } from '~/composables/useToolNav';

definePageMeta({
  title: '工具',
});

const { toolList, groupedTools, goTool } = useToolNav();
const themeStore = useThemeStore();
const { isDark } = storeToRefs(themeStore);
const { toggleTheme } = themeStore;

/** 首页固定分组顺序；未列出的分组排最后 */
const groupOrder = ['工具', '媒体类', '抖音类', '娱乐类'];

/** 首页展示顺序（按路径），未列出的工具排在分组末尾 */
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

/** 工具短名 + 一句话说明，对齐参考图「图标 / 名称 / 描述」的行内排布 */
type ToolMeta = { name: string; desc: string };

const toolMeta: Record<string, ToolMeta> = {
  '/whiteboard': { name: 'Excalidraw', desc: '手绘涂鸦，轻松创作' },
  '/preview-html': { name: 'HTML 预览', desc: '实时预览，快速调试' },
  '/github-image-host': { name: 'Git 图床', desc: '基于 Git 的图床工具' },
  '/svg-preview': { name: 'SVG 预览', desc: 'SVG 预览与优化' },
  '/text-editor': { name: '文本编辑', desc: '轻量在线编辑器' },
  '/qr-reader': { name: '二维码识别', desc: '识别二维码内容' },
  '/image-matting': { name: '在线抠图', desc: 'AI 抠图，去除背景' },
  '/pintu': { name: '拼图工坊', desc: '图片拼接与处理' },
  '/text-to-speech': { name: '文本转语音', desc: 'TTS 语音合成' },
  '/image-convert': { name: '图片转换', desc: '图片格式转换' },
  '/cut-image': { name: '图片去黑边', desc: '去除图片黑边' },
  '/gptsovits': { name: 'GPT-SoVITS', desc: '调试与推理工具' },
  '/to-audio': { name: '视频转音频', desc: '提取视频中的音频' },
  '/dy-download': { name: '无水印下载', desc: '去除水印下载' },
  '/dy-emoji': { name: '抖音 Emoji', desc: '抖音表情合集' },
  '/dy-url': { name: '抖音转链', desc: '转换抖音链接' },
  '/ikun-keyboard': { name: 'IKUN 键盘', desc: 'IKUN 专属键盘' },
};

const nameOf = (item: ToolNavItem) => toolMeta[item.path]?.name ?? item.label;
const descOf = (item: ToolNavItem) => toolMeta[item.path]?.desc ?? '';

/* ———————— 搜索过滤 ———————— */
const query = ref('');
const searchOpen = ref(false);
const searchInput = ref<HTMLInputElement | null>(null);

const keyword = computed(() => query.value.trim().toLowerCase());

const visibleGroups = computed(() => {
  const sorted = [...groupedTools.value]
    .sort((a, b) => {
      const weight = (name: string) => {
        const index = groupOrder.indexOf(name);
        return index < 0 ? groupOrder.length : index;
      };
      return weight(a.group) - weight(b.group);
    })
    .map(group => ({
      ...group,
      list: [...group.list].sort((a, b) => orderOf(a.path) - orderOf(b.path)),
    }));

  if (!keyword.value) return sorted;

  return sorted
    .map(group => ({
      ...group,
      list: group.list.filter(item => {
        const text = `${nameOf(item)} ${descOf(item)} ${item.label}`.toLowerCase();
        return text.includes(keyword.value);
      }),
    }))
    .filter(group => group.list.length > 0);
});

/** 双列瀑布：按「预估行数 + 卡片头尾留白」把分组放进较矮的那一列，避免左右高低差太大 */
const PER_ROW = 3;
/** 每张卡片的标题行 + 上下内边距，折算成等效行数 */
const BOARD_OVERHEAD = 2;

const columns = computed(() => {
  const result: { group: string; list: ToolNavItem[] }[][] = [[], []];
  const heights = [0, 0];

  for (const group of visibleGroups.value) {
    const target = heights[0] <= heights[1] ? 0 : 1;
    result[target].push(group);
    heights[target] += Math.ceil(group.list.length / PER_ROW) + BOARD_OVERHEAD;
  }

  return result.filter(column => column.length > 0);
});

const toggleSearch = async () => {
  searchOpen.value = !searchOpen.value;
  if (searchOpen.value) {
    await nextTick();
    searchInput.value?.focus();
  } else {
    query.value = '';
  }
};

const closeSearch = () => {
  searchOpen.value = false;
  query.value = '';
};

const browseAll = () => {
  query.value = '';
  searchOpen.value = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const pad2 = (value: number) => String(value).padStart(2, '0');

onMounted(() => {
  // 预加载横幅插画，避免首屏出现闪空
  const img = new Image();
  img.src = '/home-hero-art.jpg';
});
</script>

<style scoped>
/* ———————————— 设计变量 ———————————— */
.home {
  --home-bg: #08080b;
  --home-text: #f2f3f5;
  --home-dim: #8b8d98;
  --home-line: rgba(255, 255, 255, 0.07);
  --home-panel: #121216;
  --home-chip: rgba(255, 255, 255, 0.06);
  --home-chip-hover: rgba(255, 255, 255, 0.11);
  --home-accent: #3b82f6;
  --home-accent-text: #6ea0ff;
  --home-tile-hover: rgba(59, 130, 246, 0.08);
  --home-tile-border: rgba(59, 130, 246, 0.55);
  --home-hero-bg: linear-gradient(105deg, #131c36 0%, #0e1529 52%, #0b1020 100%);

  --home-font: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;

  min-height: 100vh;
  color: var(--home-text);
  font-family: var(--home-font);
  background:
    radial-gradient(900px 520px at 20% -10%, rgba(59, 130, 246, 0.1), transparent 70%),
    var(--home-bg);
}

:global(html[data-theme='light'] .home) {
  --home-bg: #f4f5f8;
  --home-text: #101828;
  --home-dim: #6b7280;
  --home-line: rgba(16, 24, 40, 0.09);
  --home-panel: #ffffff;
  --home-chip: rgba(16, 24, 40, 0.05);
  --home-chip-hover: rgba(16, 24, 40, 0.09);
  --home-accent: #2563eb;
  --home-accent-text: #2563eb;
  --home-tile-hover: rgba(37, 99, 235, 0.06);
  --home-tile-border: rgba(37, 99, 235, 0.45);
  --home-hero-bg: linear-gradient(105deg, #dfe8ff 0%, #eef2fb 52%, #f2f4f9 100%);

  background:
    radial-gradient(900px 520px at 20% -10%, rgba(37, 99, 235, 0.1), transparent 70%),
    var(--home-bg);
}

/* ———————————— 顶栏 ———————————— */
.topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  background: color-mix(in oklab, var(--home-bg) 78%, transparent);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
}

.topbar__inner {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  max-width: 1328px;
  height: 92px;
  margin: 0 auto;
  padding: 0 24px;
  border-bottom: 1px solid var(--home-line);
}

.wordmark {
  flex: none;
  font-size: 38px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.045em;
  color: var(--home-text);
  text-decoration: none;
  transition: opacity 0.2s ease;
}

.wordmark:hover {
  opacity: 0.75;
}

.topbar__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}

.search-field {
  width: 230px;
  height: 46px;
  padding: 0 18px;
  border: 1px solid var(--home-line);
  border-radius: 999px;
  background: var(--home-chip);
  color: var(--home-text);
  font-family: inherit;
  font-size: 13.5px;
  outline: none;
  transition:
    border-color 0.2s ease,
    background 0.2s ease;
}

.search-field::placeholder {
  color: var(--home-dim);
}

.search-field:focus {
  border-color: var(--home-tile-border);
  background: var(--home-chip-hover);
}

.icon-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  padding: 0;
  border: 1px solid var(--home-line);
  border-radius: 50%;
  background: var(--home-chip);
  color: color-mix(in oklab, var(--home-text) 82%, transparent);
  cursor: pointer;
  text-decoration: none;
  transition:
    color 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease,
    transform 0.15s ease;
}

.icon-btn:hover,
.icon-btn.is-on {
  color: var(--home-text);
  background: var(--home-chip-hover);
  border-color: var(--home-tile-border);
}

.icon-btn:active {
  transform: scale(0.94);
}

.icon-btn svg {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.icon-btn--brand svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
  stroke: none;
}

/* ———————————— 内容区 ———————————— */
.home-main {
  width: 100%;
  max-width: 1328px;
  margin: 0 auto;
  padding: 40px 24px 72px;
}

.boards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 28px;
}

.board-column {
  display: flex;
  flex-direction: column;
  gap: 28px;
  min-width: 0;
}

.board {
  padding: 24px 26px 26px;
  border: 1px solid var(--home-line);
  border-radius: 26px;
  background: var(--home-panel);
  transition: border-color 0.25s ease;
}

.board__head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.board__head h2 {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--home-text);
}

.board__count {
  min-width: 34px;
  padding: 4px 8px;
  border-radius: 8px;
  background: linear-gradient(180deg, #3b82f6, #2563eb);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  letter-spacing: 0.01em;
}

.board__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
  gap: 18px 8px;
}

/* ———————————— 工具条目 ———————————— */
.tile {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  padding: 8px 9px;
  border: 1px solid transparent;
  border-radius: 13px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}

.tile:hover {
  background: var(--home-tile-hover);
  border-color: var(--home-tile-border);
}

.tile:active {
  transform: scale(0.985);
}

.tile:focus-visible {
  outline: 2px solid var(--home-accent);
  outline-offset: 2px;
}

.tile:hover :deep(.tool-icon-solid) {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.tile__text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.tile__name {
  overflow: hidden;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: var(--home-text);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.tile__desc {
  overflow: hidden;
  font-size: 10.5px;
  line-height: 1.25;
  color: var(--home-dim);
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* ———————————— 底部横幅 ———————————— */
.hero {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 300px;
  margin-top: 28px;
  padding: 44px 46px;
  overflow: hidden;
  border: 1px solid var(--home-line);
  border-radius: 28px;
  background: var(--home-hero-bg);
}

.hero__art {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 58%;
  background-image: url('/home-hero-art.jpg');
  background-repeat: no-repeat;
  background-position: center right;
  background-size: cover;
  -webkit-mask-image: linear-gradient(
    to right,
    transparent 0%,
    rgba(0, 0, 0, 0.55) 26%,
    #000 46%
  );
  mask-image: linear-gradient(
    to right,
    transparent 0%,
    rgba(0, 0, 0, 0.55) 26%,
    #000 46%
  );
  pointer-events: none;
}

:global(html[data-theme='light'] .home) .hero__art {
  opacity: 0.32;
  mix-blend-mode: multiply;
}

.hero__copy {
  position: relative;
  z-index: 1;
  max-width: 430px;
}

.hero__copy h2 {
  margin: 0;
  font-size: 42px;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.035em;
  color: var(--home-text);
}

.hero__copy p {
  margin: 16px 0 0;
  font-size: 16px;
  line-height: 1.6;
  color: color-mix(in oklab, var(--home-text) 68%, transparent);
}

.hero__link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 26px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--home-accent-text);
  font-family: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition:
    gap 0.2s ease,
    color 0.2s ease;
}

.hero__link:hover {
  gap: 13px;
  color: color-mix(in oklab, var(--home-accent-text) 78%, #fff);
}

.home-empty {
  margin: 0;
  padding: 64px 20px;
  text-align: center;
  font-size: 13px;
  color: var(--home-dim);
}

/* ———————————— 响应式 ———————————— */
@media (max-width: 1120px) {
  .board__grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }

  .hero__copy h2 {
    font-size: 34px;
  }
}

@media (max-width: 900px) {
  .boards {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }

  .board-column {
    gap: 22px;
  }

  .topbar__inner {
    height: 78px;
    padding: 0 18px;
  }

  .wordmark {
    font-size: 28px;
  }

  .icon-btn {
    width: 42px;
    height: 42px;
  }

  .search-field {
    width: 170px;
    height: 42px;
  }

  .home-main {
    padding: 28px 18px 56px;
  }

  .hero {
    min-height: 240px;
    padding: 34px 28px;
  }

  .hero__art {
    width: 72%;
    opacity: 0.85;
  }
}

@media (max-width: 640px) {
  .board {
    padding: 20px 18px 22px;
    border-radius: 22px;
  }

  .board__head {
    margin-bottom: 16px;
  }

  .board__head h2 {
    font-size: 18px;
  }

  .board__grid {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 10px 4px;
  }

  .search-field {
    width: 120px;
  }

  .hero {
    align-items: flex-start;
    min-height: 260px;
    padding: 28px 22px;
    border-radius: 22px;
  }

  .hero__art {
    width: 100%;
    opacity: 0.42;
    -webkit-mask-image: linear-gradient(to top, transparent 0%, #000 65%);
    mask-image: linear-gradient(to top, transparent 0%, #000 65%);
  }

  .hero__copy h2 {
    font-size: 28px;
  }

  .hero__copy p {
    font-size: 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .icon-btn,
  .tile,
  .hero__link,
  .wordmark {
    transition: none !important;
  }
}
</style>
