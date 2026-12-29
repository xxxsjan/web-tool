<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">文本编辑</span>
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
        aria-label="文本编辑窗口"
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
              title="清空内容"
              aria-label="清空内容"
              @click="clearContent"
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
            <span class="app-window__icon" :style="iconStyle('/text-editor')">
              <span class="app-window__glyph" v-html="iconSvg('/text-editor')" aria-hidden="true" />
            </span>
            <span>文本编辑</span>
            <span v-if="loadedFileName" class="app-window__file" :title="loadedFileName">
              {{ loadedFileName }}
            </span>
          </div>

          <div class="app-window__meta" data-no-drag>
            <span>{{ lineCount }} 行 · {{ charCount }} 字</span>
            <span v-if="selectionLength" class="app-window__sel">已选 {{ selectionLength }}</span>
          </div>
        </div>

        <!-- 查找替换工具栏 -->
        <div class="find-bar">
          <div class="find-row">
            <label class="mac-field mac-field--grow">
              <svg
                class="mac-field__icon"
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
              <span class="sr-only">查找</span>
              <input
                ref="findInputRef"
                v-model="findText"
                type="search"
                enterkeyhint="search"
                autocomplete="off"
                autocorrect="off"
                autocapitalize="off"
                class="mac-input"
                placeholder="查找内容…"
                @keydown.enter.exact.prevent="onFindNext"
                @keydown.enter.shift.prevent="onFindPrev"
              />
            </label>

            <span class="match-pill">{{ matchStatus || '—' }}</span>

            <button
              type="button"
              class="mac-icon-btn"
              :disabled="!canSearch"
              aria-label="上一个"
              title="上一个（Shift+Enter）"
              @click="onFindPrev"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 14.5l6-6 6 6" />
              </svg>
            </button>
            <button
              type="button"
              class="mac-icon-btn"
              :disabled="!canSearch"
              aria-label="下一个"
              title="下一个（Enter）"
              @click="onFindNext"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 9.5l6 6 6-6" />
              </svg>
            </button>

            <div class="opt-group">
              <button
                type="button"
                class="opt-chip"
                :class="{ 'opt-chip--on': caseSensitive }"
                :aria-pressed="caseSensitive"
                @click="caseSensitive = !caseSensitive"
              >
                区分大小写
              </button>
              <button
                type="button"
                class="opt-chip"
                :class="{ 'opt-chip--on': useRegex }"
                :aria-pressed="useRegex"
                @click="useRegex = !useRegex"
              >
                正则
              </button>
              <button
                type="button"
                class="opt-chip"
                :class="{ 'opt-chip--on': wholeWord, 'opt-chip--disabled': useRegex }"
                :disabled="useRegex"
                :aria-pressed="wholeWord"
                @click="wholeWord = !wholeWord"
              >
                全词匹配
              </button>
            </div>
          </div>

          <div class="find-row">
            <label class="mac-field mac-field--grow">
              <svg
                class="mac-field__icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M4 7h9" />
                <path d="M10 4l3 3-3 3" />
                <path d="M20 17h-9" />
                <path d="M14 14l-3 3 3 3" />
              </svg>
              <span class="sr-only">替换为</span>
              <input
                v-model="replaceText"
                type="text"
                enterkeyhint="done"
                autocomplete="off"
                class="mac-input"
                placeholder="替换为…"
                @keydown.enter.exact.prevent="onReplaceOne"
              />
            </label>

            <button
              type="button"
              class="mac-btn"
              :disabled="!canReplace"
              @click="onReplaceOne"
            >
              替换
            </button>
            <button
              type="button"
              class="mac-btn mac-btn--primary"
              :disabled="!canReplace"
              @click="onReplaceAll"
            >
              全部替换
            </button>

            <span class="shortcut-hint">⌘/Ctrl+F 查找 · Enter 下一个 · Shift+Enter 上一个</span>
          </div>

          <p v-if="regexError" class="find-msg find-msg--error">{{ regexError }}</p>
          <p v-else-if="lastAction" class="find-msg find-msg--ok">{{ lastAction }}</p>
        </div>

        <!-- 编辑区 -->
        <div class="editor-wrap">
          <div class="editor-shell">
            <ClientOnly>
              <Codemirror
                v-model="content"
                class="cm-host"
                placeholder="在此粘贴或输入文本，也可点「打开文件」载入 TXT / HTML…"
                :autofocus="true"
                :indent-with-tab="true"
                :tab-size="2"
                :extensions="extensions"
                @ready="onEditorReady"
              />
              <template #fallback>
                <div class="editor-fallback">加载编辑器…</div>
              </template>
            </ClientOnly>
          </div>
        </div>

        <!-- 底部状态栏 -->
        <footer class="status-bar">
          <div class="status-info">
            <span v-if="loadedFileName" class="file-chip" :title="loadedFileName">
              {{ loadedFileName }}
            </span>
            <span>{{ lineCount }} 行 · {{ charCount }} 字</span>
            <span v-if="selectionLength"> · 已选 {{ selectionLength }}</span>
          </div>

          <div class="status-actions">
            <input
              ref="fileInputRef"
              type="file"
              class="file-input"
              accept=".txt,.html,.htm,text/plain,text/html"
              @change="onFileSelected"
            />
            <button
              type="button"
              class="mac-btn mac-btn--small"
              @click="openFilePicker"
            >
              打开文件
            </button>
            <button
              type="button"
              class="mac-btn mac-btn--small"
              :disabled="!content"
              @click="clearContent"
            >
              清空
            </button>
            <button
              type="button"
              class="mac-btn mac-btn--small"
              :disabled="!content"
              @click="copyContent"
            >
              {{ copyLabel }}
            </button>
            <button
              type="button"
              class="mac-btn mac-btn--small"
              :disabled="!content"
              @click="downloadContent"
            >
              下载
            </button>
          </div>
        </footer>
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
import { Codemirror } from 'vue-codemirror';
import {
  Decoration,
  EditorView,
  ViewPlugin,
  drawSelection,
  dropCursor,
  keymap,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view';
import { EditorState, Prec, RangeSetBuilder, type Extension } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import {
  SearchQuery,
  findNext,
  findPrevious,
  getSearchQuery,
  replaceAll as cmReplaceAll,
  replaceNext,
  search,
  setSearchQuery,
} from '@codemirror/search';
import { storeToRefs } from 'pinia';
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  tool: true,
  title: '文本编辑',
  icon: 'notebook',
  group: '工具',
  layout: false,
  ssr: false,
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

/* ———————— 文本编辑逻辑（保持不变） ———————— */
const content = ref('');
const findText = ref('');
const replaceText = ref('');
const caseSensitive = ref(false);
const useRegex = ref(false);
const wholeWord = ref(false);
const currentMatchIndex = ref(-1);
const matchCount = ref(0);
const lastAction = ref('');
const copyLabel = ref('复制');
const selectionLength = ref(0);
const regexError = ref('');

const findInputRef = ref<HTMLInputElement | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);
const loadedFileName = ref('');
const viewRef = shallowRef<EditorView | null>(null);

const charCount = computed(() => content.value.length);
const lineCount = computed(() => {
  if (!content.value) return 0;
  return content.value.split(/\r\n|\r|\n/).length;
});

const canSearch = computed(
  () => Boolean(findText.value) && !regexError.value && matchCount.value > 0,
);
const canReplace = computed(() => canSearch.value);

const matchStatus = computed(() => {
  if (!findText.value) return '';
  if (regexError.value) return '错误';
  if (matchCount.value === 0) return '0 处';
  if (currentMatchIndex.value < 0) return `${matchCount.value} 处`;
  return `${currentMatchIndex.value + 1}/${matchCount.value}`;
});

const matchMark = Decoration.mark({ class: 'cm-searchMatch' });
const selectedMatchMark = Decoration.mark({
  class: 'cm-searchMatch cm-searchMatch-selected',
});

/**
 * CodeMirror 内置 searchHighlighter 仅在搜索面板打开时渲染高亮。
 * 我们用外部工具栏，所以自行根据 SearchQuery 画装饰。
 */
const alwaysOnSearchHighlighter = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = this.build(view);
    }

    update(update: ViewUpdate) {
      const queryChanged = update.transactions.some(tr =>
        tr.effects.some(e => e.is(setSearchQuery)),
      );
      if (
        queryChanged ||
        update.docChanged ||
        update.selectionSet ||
        update.viewportChanged
      ) {
        this.decorations = this.build(update.view);
      }
    }

    build(view: EditorView) {
      const query = getSearchQuery(view.state);
      if (!query.valid) return Decoration.none;

      const builder = new RangeSetBuilder();
      const sel = view.state.selection.main;
      let lastTo = -1;

      for (let i = 0, ranges = view.visibleRanges, len = ranges.length; i < len; i++) {
        let { from, to } = ranges[i];
        while (i < len - 1 && to > ranges[i + 1].from - 500) {
          to = ranges[++i].to;
        }
        const cursor = query.getCursor(view.state, from, to);
        for (let item = cursor.next(); !item.done; item = cursor.next()) {
          const { from: a, to: b } = item.value;
          if (b <= lastTo) continue;
          lastTo = b;
          const selected = sel.from === a && sel.to === b;
          builder.add(a, b, selected ? selectedMatchMark : matchMark);
        }
      }

      return builder.finish();
    }
  },
  { decorations: v => v.decorations },
);

const editorTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '16px',
    backgroundColor: 'transparent',
    color: 'var(--color-base-content, #111)',
  },
  '.cm-scroller': {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    lineHeight: '1.65',
    overflow: 'auto',
    height: '100%',
  },
  '.cm-content': {
    caretColor: 'transparent', /* 使用 drawSelection 自绘光标 */
    padding: '12px 14px',
    minHeight: '100%',
  },
  '.cm-gutters': {
    display: 'none',
  },
  '&.cm-focused': {
    outline: 'none',
  },
  '.cm-activeLine': {
    backgroundColor: 'transparent',
  },
  '.cm-cursor, .cm-cursor-primary, .cm-dropCursor': {
    borderLeftColor: 'currentColor',
    borderLeftWidth: '2px',
  },
  '&.cm-focused .cm-cursor': {
    borderLeftColor: 'currentColor',
  },
  /* VS Code 风格搜索高亮 */
  '.cm-searchMatch': {
    backgroundColor: '#ea5c0055',
    outline: '1px solid #ea5c0088',
    borderRadius: '2px',
  },
  '.cm-searchMatch-selected': {
    backgroundColor: '#00a2db99',
    outline: '1px solid #008cbe',
    borderRadius: '2px',
  },
  '@media (min-width: 640px)': {
    '&': {
      fontSize: '13px',
    },
    '.cm-content': {
      padding: '14px 16px',
    },
  },
});

const extensions: Extension[] = [
  history(),
  drawSelection({ cursorBlinkRate: 1200 }),
  dropCursor(),
  search({ top: true }),
  Prec.high(alwaysOnSearchHighlighter),
  EditorView.lineWrapping,
  keymap.of([
    ...defaultKeymap,
    ...historyKeymap,
    {
      key: 'Mod-f',
      run: () => {
        findInputRef.value?.focus();
        findInputRef.value?.select();
        return true;
      },
      preventDefault: true,
    },
    {
      key: 'F3',
      run: view => findNext(view),
    },
    {
      key: 'Shift-F3',
      run: view => findPrevious(view),
    },
  ]),
  editorTheme,
  EditorView.updateListener.of(update => {
    if (update.selectionSet || update.docChanged) {
      syncSelectionAndMatches(update.view);
    }
  }),
  EditorState.tabSize.of(2),
];

function buildQuery() {
  return new SearchQuery({
    search: findText.value,
    caseSensitive: caseSensitive.value,
    regexp: useRegex.value,
    wholeWord: !useRegex.value && wholeWord.value,
    replace: replaceText.value,
    literal: true,
  });
}

function applySearchQuery(view = viewRef.value) {
  if (!view) return;
  const query = buildQuery();
  regexError.value = '';
  if (findText.value && useRegex.value && !query.valid) {
    regexError.value = '正则无效';
  }
  view.dispatch({ effects: setSearchQuery.of(query) });
  refreshMatchInfo(view);
}

function collectMatchRanges(view: EditorView) {
  const query = getSearchQuery(view.state);
  if (!query.valid || !findText.value) return [] as { from: number; to: number }[];
  const ranges: { from: number; to: number }[] = [];
  const cursor = query.getCursor(view.state);
  for (let item = cursor.next(); !item.done; item = cursor.next()) {
    ranges.push(item.value);
    if (ranges.length > 20000) break;
  }
  return ranges;
}

function refreshMatchInfo(view: EditorView) {
  if (regexError.value || !findText.value) {
    matchCount.value = 0;
    currentMatchIndex.value = -1;
    return;
  }
  const ranges = collectMatchRanges(view);
  matchCount.value = ranges.length;
  const sel = view.state.selection.main;
  const idx = ranges.findIndex(r => r.from === sel.from && r.to === sel.to);
  currentMatchIndex.value = idx;
}

function syncSelectionAndMatches(view: EditorView) {
  const sel = view.state.selection.main;
  selectionLength.value = Math.abs(sel.to - sel.from);
  if (findText.value) refreshMatchInfo(view);
}

function onEditorReady(payload: { view: EditorView }) {
  viewRef.value = payload.view;
  applySearchQuery(payload.view);
  requestAnimationFrame(() => payload.view.focus());
}

watch([findText, caseSensitive, useRegex, wholeWord, replaceText], () => {
  lastAction.value = '';
  applySearchQuery();
});

function onFindNext() {
  const view = viewRef.value;
  if (!view || !findText.value || regexError.value) return;
  applySearchQuery(view);
  findNext(view);
  refreshMatchInfo(view);
  lastAction.value = '';
}

function onFindPrev() {
  const view = viewRef.value;
  if (!view || !findText.value || regexError.value) return;
  applySearchQuery(view);
  findPrevious(view);
  refreshMatchInfo(view);
  lastAction.value = '';
}

function onReplaceOne() {
  const view = viewRef.value;
  if (!view || !canReplace.value) return;
  applySearchQuery(view);
  const before = matchCount.value;
  const ranges = collectMatchRanges(view);
  const sel = view.state.selection.main;
  const onMatch = ranges.some(r => r.from === sel.from && r.to === sel.to);
  if (!onMatch) {
    findNext(view);
  }
  replaceNext(view);
  refreshMatchInfo(view);
  if (matchCount.value === 0) {
    lastAction.value = before > 0 ? '已替换 1 处，无更多匹配' : '';
  } else {
    lastAction.value = '已替换 1 处';
  }
}

function onReplaceAll() {
  const view = viewRef.value;
  if (!view || !canReplace.value) return;
  applySearchQuery(view);
  const count = matchCount.value;
  cmReplaceAll(view);
  refreshMatchInfo(view);
  lastAction.value = `已全部替换 ${count} 处`;
}

function openFilePicker() {
  fileInputRef.value?.click();
}

function isAllowedTextFile(file: File) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.txt') || name.endsWith('.html') || name.endsWith('.htm')) {
    return true;
  }
  const type = (file.type || '').toLowerCase();
  return type === 'text/plain' || type === 'text/html' || type === 'application/xhtml+xml';
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  if (!isAllowedTextFile(file)) {
    regexError.value = '仅支持 TXT 或 HTML 文件';
    lastAction.value = '';
    return;
  }

  try {
    const text = await file.text();
    content.value = text;
    loadedFileName.value = file.name;
    regexError.value = '';
    lastAction.value = `已载入 ${file.name}`;
    currentMatchIndex.value = -1;
    selectionLength.value = 0;
    await nextTick();
    applySearchQuery();
    viewRef.value?.focus();
  } catch {
    regexError.value = '读取文件失败，请重试';
    lastAction.value = '';
  }
}

function clearContent() {
  content.value = '';
  loadedFileName.value = '';
  currentMatchIndex.value = -1;
  matchCount.value = 0;
  lastAction.value = '已清空';
  selectionLength.value = 0;
  nextTick(() => applySearchQuery());
}

async function copyContent() {
  if (!content.value) return;
  try {
    await navigator.clipboard.writeText(content.value);
    copyLabel.value = '已复制';
    setTimeout(() => {
      copyLabel.value = '复制';
    }, 1500);
  } catch {
    copyLabel.value = '失败';
    setTimeout(() => {
      copyLabel.value = '复制';
    }, 1500);
  }
}

function downloadContent() {
  if (!content.value) return;
  const blob = new Blob([content.value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `text-${Date.now()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  lastAction.value = '已下载';
}

onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);
});

onBeforeUnmount(() => {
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
  width: min(1120px, 100%);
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
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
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

.app-window__file {
  max-width: 180px;
  overflow: hidden;
  padding: 2px 8px;
  border: 1px solid var(--mac-border);
  border-radius: 999px;
  background: var(--mac-hover);
  color: var(--mac-text-dim);
  font-size: 11.5px;
  font-weight: 500;
  text-overflow: ellipsis;
}

.app-window__meta {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11.5px;
  white-space: nowrap;
}

.app-window__sel {
  padding: 2px 7px;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-accent) 18%, transparent);
  color: var(--mac-accent);
}

/* ———————————— 查找 / 替换工具栏 ———————————— */
.find-bar {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--mac-hairline);
}

.find-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.mac-field {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--mac-border);
  border-radius: 8px;
  background: var(--mac-hover);
  color: var(--mac-text);
  transition:
    border-color 0.15s ease,
    background 0.15s ease,
    box-shadow 0.15s ease;
}

.mac-field--grow {
  flex: 1 1 180px;
  min-width: 0;
}

.mac-field:focus-within {
  border-color: color-mix(in oklab, var(--mac-accent) 70%, transparent);
  background: var(--mac-hover-strong);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.mac-field__icon {
  flex: none;
  width: 14px;
  height: 14px;
  opacity: 0.6;
}

.mac-input {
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

.mac-input::placeholder {
  color: var(--mac-text-dim);
  opacity: 1;
}

.mac-input::-webkit-search-cancel-button {
  display: none;
}

.match-pill {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  min-width: 54px;
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--mac-hairline);
  border-radius: 8px;
  background: var(--mac-hover);
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.mac-icon-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid var(--mac-border);
  border-radius: 8px;
  background: var(--mac-hover);
  color: var(--mac-text);
  cursor: pointer;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    transform 0.1s ease,
    opacity 0.15s ease;
}

.mac-icon-btn svg {
  width: 15px;
  height: 15px;
}

.mac-icon-btn:hover:not(:disabled) {
  background: var(--mac-hover-strong);
}

.mac-icon-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.mac-icon-btn:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: 1px;
}

.mac-icon-btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.opt-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.opt-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 26px;
  padding: 0 10px;
  border: 1px solid var(--mac-border);
  border-radius: 999px;
  background: transparent;
  color: var(--mac-text-dim);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease;
}

.opt-chip:hover:not(:disabled) {
  background: var(--mac-hover);
  color: var(--mac-text);
}

.opt-chip:focus-visible {
  outline: 2px solid var(--mac-focus);
  outline-offset: 1px;
}

.opt-chip--on {
  border-color: color-mix(in oklab, var(--mac-accent) 60%, transparent);
  background: color-mix(in oklab, var(--mac-accent) 20%, transparent);
  color: var(--mac-accent);
}

.opt-chip--disabled,
.opt-chip:disabled {
  opacity: 0.4;
  pointer-events: none;
}

.shortcut-hint {
  margin-left: auto;
  color: var(--mac-text-dim);
  font-size: 11.5px;
  white-space: nowrap;
}

.find-msg {
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
}

.find-msg--error {
  color: var(--mac-danger);
}

.find-msg--ok {
  color: color-mix(in oklab, #34c759 78%, var(--mac-text));
}

/* 按钮 */
.mac-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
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

/* ———————————— 编辑区 ———————————— */
.editor-wrap {
  display: flex;
  flex: 1;
  min-height: 0;
  padding: 14px 16px;
}

.editor-shell {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  background: var(--mac-editor-bg);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.editor-shell:focus-within {
  border-color: color-mix(in oklab, var(--mac-accent) 60%, transparent);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 18%, transparent);
}

.cm-host {
  display: block;
  width: 100%;
  height: 100%;
}

.cm-host :deep(.cm-editor) {
  height: 100%;
  background: transparent;
}

.cm-host :deep(.cm-scroller) {
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
}

.cm-host :deep(.cm-scroller::-webkit-scrollbar) {
  width: 9px;
  height: 9px;
}

.cm-host :deep(.cm-scroller::-webkit-scrollbar-track) {
  background: transparent;
}

.cm-host :deep(.cm-scroller::-webkit-scrollbar-thumb) {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-text) 24%, transparent);
  background-clip: padding-box;
}

.cm-host :deep(.cm-cursor),
.cm-host :deep(.cm-cursor-primary) {
  border-left: 2px solid currentColor !important;
  margin-left: -1px;
  pointer-events: none;
}

.cm-host :deep(.cm-editor.cm-focused) {
  outline: none;
}

/* 兜底确保高亮可见（部分主题/预检可能压低 mark 背景） */
.cm-host :deep(.cm-searchMatch) {
  background-color: #ea5c0055 !important;
  outline: 1px solid #ea5c0088;
  border-radius: 2px;
}

.cm-host :deep(.cm-searchMatch-selected) {
  background-color: #00a2db99 !important;
  outline: 1px solid #008cbe;
}

.editor-fallback {
  display: flex;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: var(--mac-text-dim);
  font-size: 13px;
}

/* ———————————— 底部状态栏 ———————————— */
.status-bar {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  padding: 9px 16px;
  border-top: 1px solid var(--mac-hairline);
}

.status-info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
  color: var(--mac-text-dim);
  font-family: var(--mac-mono);
  font-size: 11.5px;
}

.file-chip {
  max-width: 190px;
  overflow: hidden;
  padding: 2px 8px;
  border: 1px solid var(--mac-border);
  border-radius: 999px;
  background: var(--mac-hover);
  color: var(--mac-text);
  font-family: var(--mac-font);
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

.file-input {
  display: none;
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

  .shortcut-hint {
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

  .find-bar {
    padding: 10px 12px;
  }

  .editor-wrap {
    padding: 10px 12px;
  }

  .status-bar {
    padding: 8px 12px;
  }

  .mac-input {
    font-size: 16px;
  }

  .mac-field,
  .match-pill,
  .mac-icon-btn {
    height: 34px;
  }

  .mac-icon-btn {
    width: 34px;
  }

  .mac-btn {
    height: 32px;
  }

  .mac-btn--small {
    height: 30px;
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

  .app-window__file {
    max-width: 96px;
  }

  .opt-chip {
    height: 28px;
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
  .mac-field,
  .editor-shell {
    transition: none;
  }
}
</style>
