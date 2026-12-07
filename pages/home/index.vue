<template>
  <div class="home">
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
import { computed, onMounted, ref } from 'vue';
import { useToolNav, type ToolNavItem } from '~/composables/useToolNav';

definePageMeta({
  title: '工具',
});

const { toolList, groupedTools, goTool } = useToolNav();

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

/* ———————— 搜索过滤（入口已迁移到 AppHeader，保留 query 以便未来接入） ———————— */
const query = ref('');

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
  --home-board-bg: linear-gradient(
    160deg,
    rgba(255, 255, 255, 0.1),
    rgba(255, 255, 255, 0.02)
  );
  --home-board-border: rgba(255, 255, 255, 0.12);
  --home-board-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 20px 50px -24px rgba(0, 0, 0, 0.65);
  --home-hero-bg: linear-gradient(105deg, #131c36 0%, #0e1529 52%, #0b1020 100%);

  --home-font: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;

  min-height: 100vh;
  color: var(--home-text);
  font-family: var(--home-font);
  /* 背景透明：让 default 布局的 ParticlesJs 粒子层透出来，与其他页面一致 */
  background: transparent;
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
  --home-board-bg: linear-gradient(
    160deg,
    rgba(255, 255, 255, 0.5),
    rgba(255, 255, 255, 0.18)
  );
  --home-board-border: rgba(16, 24, 40, 0.08);
  --home-board-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    0 18px 44px -22px rgba(16, 24, 40, 0.2);
  --home-hero-bg: linear-gradient(105deg, #dfe8ff 0%, #eef2fb 52%, #f2f4f9 100%);

  background: transparent;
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
  border: 1px solid var(--home-board-border);
  border-radius: 26px;
  /* 通透玻璃：低透明度渐变 + 细描边，让粒子背景透出 */
  background: var(--home-board-bg);
  box-shadow: var(--home-board-shadow);
  transition:
    border-color 0.25s ease,
    background 0.25s ease,
    box-shadow 0.25s ease;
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
  .tile,
  .hero__link {
    transition: none !important;
  }
}
</style>
