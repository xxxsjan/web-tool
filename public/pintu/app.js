'use strict';

const $ = (sel, root = document) => root.querySelector(sel);

const el = {
  fileInput: $('#fileInput'),
  pickBtn: $('#pickBtn'),
  emptyPickBtn: $('#emptyPickBtn'),
  sortNameBtn: $('#sortNameBtn'),
  sortTimeBtn: $('#sortTimeBtn'),
  clearBtn: $('#clearBtn'),
  modeGroup: $('#modeGroup'),
  gridField: $('#gridField'),
  rowsInput: $('#rowsInput'),
  colsInput: $('#colsInput'),
  gridHint: $('#gridHint'),
  meshRow: $('#meshRow'),
  resetMeshBtn: $('#resetMeshBtn'),
  gapHint: $('#gapHint'),
  sizeField: $('#sizeField'),
  comicSizeField: $('#comicSizeField'),
  cellWInput: $('#cellWInput'),
  cellHInput: $('#cellHInput'),
  stageTip: $('#stageTip'),
  sizeInput: $('#sizeInput'),
  sizeLabel: $('#sizeLabel'),
  gapRange: $('#gapRange'),
  gapOut: $('#gapOut'),
  bgColor: $('#bgColor'),
  bgHex: $('#bgHex'),
  transparentChk: $('#transparentChk'),
  formatGroup: $('#formatGroup'),
  qualityField: $('#qualityField'),
  qualityRange: $('#qualityRange'),
  qualityOut: $('#qualityOut'),
  exportBtn: $('#exportBtn'),
  outputDims: $('#outputDims'),
  sizeReadout: $('#sizeReadout'),
  previewCanvas: $('#previewCanvas'),
  previewChip: $('#previewChip'),
  dropZone: $('#dropZone'),
  dropOverlay: $('#dropOverlay'),
  emptyState: $('#emptyState'),
  filmstrip: $('#filmstrip'),
  stripCount: $('#stripCount'),
  toast: $('#toast'),
  themeToggle: $('#themeToggle'),
};

const state = {
  items: [],
  mode: 'h',
  rows: 3,
  cols: 4,
  size: 1080,
  gap: 0,
  bg: '#ffffff',
  transparent: false,
  format: 'png',
  quality: 0.92,
  comic: {
    rows: 2,
    cols: 3,
    nodes: [],
    slots: [],
    transforms: new Map(),
    cellW: 0,
    cellH: 0,
  },
};

let seq = 0;
let exporting = false;
let renderQueued = false;
let dragThumbId = null;
let dragDepth = 0;
let toastTimer = 0;
let lastPreview = null;
let comicDrag = null;
let comicHover = null;
let comicDropTarget = null;
let comicHintShown = false;

const collator = new Intl.Collator('zh-Hans-CN', { numeric: true, sensitivity: 'base' });
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- 明暗主题 ---------- */

const THEME_KEY = 'pintu-theme';
const themeMeta = document.querySelector('meta[name="theme-color"]');

function readTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch (err) {
    return null;
  }
}

function applyTheme(next) {
  const dark = next === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  el.themeToggle.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
  el.themeToggle.setAttribute('aria-pressed', String(dark));
  el.themeToggle.title = dark ? '开灯（浅色）' : '关灯（深色）';
  if (themeMeta) themeMeta.content = dark ? '#141512' : '#f6f4ee';
}

let theme = readTheme() === 'dark' ? 'dark' : 'light';
applyTheme(theme);

el.themeToggle.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (err) {
    /* 隐私模式下忽略 */
  }
  applyTheme(theme);
});

/* ---------- 基础反馈 ---------- */

function toast(message) {
  el.toast.textContent = message;
  el.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('is-visible'), 2400);
}

/* ---------- 读取图片 ---------- */

const isImageFile = (file) =>
  !!file && (file.type ? file.type.startsWith('image/') : /\.(png|jpe?g|webp|bmp|gif|avif)$/i.test(file.name));

function loadBitmap(file) {
  if (window.createImageBitmap) {
    return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => loadImageElement(file));
  }
  return loadImageElement(file);
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('decode failed'));
    };
    img.src = url;
  });
}

async function filesFromDataTransfer(dt) {
  const items = dt.items ? Array.from(dt.items) : [];
  const entries = items
    .map((i) => (typeof i.webkitGetAsEntry === 'function' ? i.webkitGetAsEntry() : null))
    .filter(Boolean);
  if (!entries.length || !entries.some((e) => e.isDirectory)) return Array.from(dt.files || []);

  const out = [];
  for (const entry of entries) await walkEntry(entry, out);
  return out;
}

async function walkEntry(entry, out) {
  if (entry.isFile) {
    const file = await new Promise((res, rej) => entry.file(res, rej));
    out.push(file);
    return;
  }
  if (!entry.isDirectory) return;
  const reader = entry.createReader();
  let batch;
  do {
    batch = await new Promise((res, rej) => reader.readEntries(res, rej));
    for (const child of batch) await walkEntry(child, out);
  } while (batch.length);
}

async function addFiles(fileList) {
  const files = Array.from(fileList || []).filter(isImageFile);
  if (!files.length) {
    toast('没有找到可用的图片文件');
    return;
  }

  const wasEmpty = state.items.length === 0;
  document.body.classList.add('is-busy');

  const loaded = [];
  const failed = [];
  for (const file of files) {
    try {
      const bitmap = await loadBitmap(file);
      const w = bitmap.width || bitmap.naturalWidth;
      const h = bitmap.height || bitmap.naturalHeight;
      if (!w || !h) throw new Error('empty image');
      loaded.push({
        id: ++seq,
        name: file.name,
        bitmap,
        w,
        h,
        lastModified: file.lastModified || Date.now(),
        url: URL.createObjectURL(file),
      });
    } catch (err) {
      failed.push(file.name);
    }
  }

  loaded.sort((a, b) => collator.compare(a.name, b.name));
  if (loaded.length) {
    state.items = state.items.concat(loaded);
    if (wasEmpty) applyDefaultSize();
  }

  document.body.classList.remove('is-busy');
  renderFilmstrip();
  scheduleRender();

  if (failed.length) toast(`${failed.length} 张图片读取失败，已跳过`);
  else if (loaded.length) toast(`已导入 ${loaded.length} 张图片`);
}

function applyDefaultSize() {
  if (!state.items.length) return;
  const cross = state.items.map((it) => (state.mode === 'v' ? it.w : it.h));
  const value = clamp(Math.max(...cross), 40, 4096);
  state.size = value;
  el.sizeInput.value = String(value);
  if (state.mode === 'comic') {
    initComicCellSize();
    el.cellWInput.value = String(state.comic.cellW);
    el.cellHInput.value = String(state.comic.cellH);
  }
}

/* ---------- 布局计算 ---------- */

function buildLayout(scale) {
  if (!state.items.length) return null;
  if (state.mode === 'comic') return buildComicLayout(scale);
  return state.mode === 'grid' ? buildGridLayout(scale) : buildStripLayout(scale);
}

function buildStripLayout(scale) {
  const target = state.size * scale;
  const cross = Math.max(1, Math.round(target));
  const gapPx = Math.round(state.gap * scale);
  const cells = [];
  let cursor = 0;

  for (const item of state.items) {
    const ratio = state.mode === 'h' ? item.w / item.h : item.h / item.w;
    const start = Math.round(cursor);
    const len = Math.max(1, Math.round(target * ratio));
    cells.push(
      state.mode === 'h'
        ? { item, x: start, y: 0, w: len, h: cross }
        : { item, x: 0, y: start, w: cross, h: len }
    );
    cursor = start + len + gapPx;
  }

  const total = Math.max(1, Math.round(cursor - gapPx));
  return {
    width: state.mode === 'h' ? total : cross,
    height: state.mode === 'h' ? cross : total,
    cells,
  };
}

/* 宫格：单元格等比，取所有图片宽高比的中位数 */
function cellRatio() {
  const ratios = state.items.map((it) => it.w / it.h).sort((a, b) => a - b);
  return ratios[Math.floor((ratios.length - 1) / 2)] || 1;
}

function fitInside(item, boxX, boxY, boxW, boxH) {
  const s = Math.min(boxW / item.w, boxH / item.h);
  const w = Math.max(1, Math.round(item.w * s));
  const h = Math.max(1, Math.round(item.h * s));
  return { x: boxX + Math.round((boxW - w) / 2), y: boxY + Math.round((boxH - h) / 2), w, h };
}

function buildGridLayout(scale) {
  const cellH = Math.max(1, Math.round(state.size * scale));
  const cellW = Math.max(1, Math.round(cellH * cellRatio()));
  const gapPx = Math.max(0, Math.round(state.gap * scale));
  const cols = Math.max(1, state.cols);
  const rows = Math.max(1, state.rows);
  const cells = [];
  const limit = Math.min(state.items.length, rows * cols);

  for (let i = 0; i < limit; i += 1) {
    const item = state.items[i];
    const boxX = (i % cols) * (cellW + gapPx);
    const boxY = Math.floor(i / cols) * (cellH + gapPx);
    cells.push({ item, ...fitInside(item, boxX, boxY, cellW, cellH) });
  }

  return {
    width: Math.max(1, cols * cellW + (cols - 1) * gapPx),
    height: Math.max(1, rows * cellH + (rows - 1) * gapPx),
    cells,
  };
}

/* ---------- 漫画分格 ---------- */

const COMIC_MAX_LINES = 8;

function ensureComicMesh(rebuild = false) {
  const { rows, cols } = state.comic;
  const rowCount = rows + 1;
  const colCount = cols + 1;
  if (!rebuild && state.comic.nodes.length === rowCount && state.comic.nodes[0]?.length === colCount) return;
  state.comic.nodes = Array.from({ length: rowCount }, (_, r) =>
    Array.from({ length: colCount }, (_, c) => ({ x: c / cols, y: r / rows }))
  );
}

function comicSep() {
  return Math.min(0.03, 0.4 / Math.max(state.comic.rows, state.comic.cols));
}

/* 节点约束：外框保持矩形，内部节点维持行列顺序 */
function constrainComicNode(r, c, x, y) {
  const { rows, cols, nodes } = state.comic;
  const sep = comicSep();
  if (c === 0) x = 0;
  else if (c === cols) x = 1;
  else x = clamp(x, nodes[r][c - 1].x + sep, nodes[r][c + 1].x - sep);
  if (r === 0) y = 0;
  else if (r === rows) y = 1;
  else y = clamp(y, nodes[r - 1][c].y + sep, nodes[r + 1][c].y - sep);
  return { x, y };
}

function comicTransform(item) {
  let t = state.comic.transforms.get(item.id);
  if (!t) {
    t = { zoom: 1, panX: 0, panY: 0 };
    state.comic.transforms.set(item.id, t);
  }
  return t;
}

function clampComicPan(item, bbox, t) {
  const cover = Math.max(bbox.w / item.w, bbox.h / item.h);
  const w = item.w * cover * t.zoom;
  const h = item.h * cover * t.zoom;
  const maxX = w >= bbox.w ? (w - bbox.w) / (2 * bbox.w) : Math.max(0, (bbox.w - w) / (2 * bbox.w));
  const maxY = h >= bbox.h ? (h - bbox.h) / (2 * bbox.h) : Math.max(0, (bbox.h - h) / (2 * bbox.h));
  t.panX = clamp(t.panX, -maxX, maxX);
  t.panY = clamp(t.panY, -maxY, maxY);
}

function comicNodePx(node, layout) {
  return { x: node.x * layout.width, y: node.y * layout.height };
}

function initComicCellSize() {
  if (state.comic.cellW && state.comic.cellH) return;
  const h = clamp(Math.round(state.size) || 1080, 40, 8192);
  const ratio = state.items.length ? cellRatio() : 4 / 3;
  state.comic.cellH = h;
  state.comic.cellW = clamp(Math.round(h * ratio), 40, 8192);
}

/* 栏位：按格子数量维护图片位置，空位为 null */
function ensureComicSlots() {
  const size = Math.max(1, state.comic.rows * state.comic.cols);
  const ids = new Set(state.items.map((it) => it.id));
  let slots = Array.isArray(state.comic.slots) ? state.comic.slots.slice() : [];
  if (slots.length > size) slots.length = size;
  while (slots.length < size) slots.push(null);
  slots = slots.map((id) => (id != null && ids.has(id) ? id : null));

  const placed = new Set(slots.filter((id) => id != null));
  const unplaced = state.items.filter((it) => !placed.has(it.id));
  for (let i = 0; i < slots.length && unplaced.length; i += 1) {
    if (slots[i] == null) slots[i] = unplaced.shift().id;
  }
  state.comic.slots = slots;
}

function comicSlotOf(itemId) {
  return state.comic.slots.indexOf(itemId);
}

function assignComicSlot(itemId, index) {
  ensureComicSlots();
  const slots = state.comic.slots;
  if (index < 0 || index >= slots.length) return false;
  const from = slots.indexOf(itemId);
  if (from === index) return false;

  const targetId = slots[index];
  if (from !== -1) slots[from] = targetId == null ? null : targetId;
  slots[index] = itemId;
  ensureComicSlots();
  renderFilmstrip();
  scheduleRender();
  return true;
}

function buildComicLayout(scale) {
  ensureComicMesh();
  ensureComicSlots();
  initComicCellSize();
  const { rows, cols } = state.comic;
  const cellH = Math.max(1, Math.round(state.comic.cellH * scale));
  const cellW = Math.max(1, Math.round(state.comic.cellW * scale));
  const width = Math.max(1, Math.round(cols * cellW));
  const height = Math.max(1, Math.round(rows * cellH));
  const gapPx = Math.max(0, Math.round(state.gap * scale));
  const byId = new Map(state.items.map((it) => [it.id, it]));
  const cells = [];

  for (let i = 0; i < rows * cols; i += 1) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const id = state.comic.slots[i];
    const item = id == null ? null : byId.get(id) || null;
    const toPx = (node) => ({ x: node.x * width, y: node.y * height });
    const quad = [
      state.comic.nodes[r][c],
      state.comic.nodes[r][c + 1],
      state.comic.nodes[r + 1][c + 1],
      state.comic.nodes[r + 1][c],
    ].map(toPx);
    const xs = quad.map((p) => p.x);
    const ys = quad.map((p) => p.y);
    const bbox = {
      x: Math.min(...xs),
      y: Math.min(...ys),
      w: Math.max(1, Math.max(...xs) - Math.min(...xs)),
      h: Math.max(1, Math.max(...ys) - Math.min(...ys)),
    };
    cells.push({
      index: i,
      r,
      c,
      item,
      quad,
      bbox,
      transform: item ? comicTransform(item) : null,
    });
  }

  return { kind: 'comic', width, height, cells, gapPx, rows, cols };
}

/* 格内图片剪裁到四边形，按 cover + 用户缩放/平移绘制 */
function paintComicCells(ctx, layout) {
  for (const cell of layout.cells) {
    const { item, quad, bbox, transform } = cell;
    if (!item) continue;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(quad[0].x, quad[0].y);
    for (let i = 1; i < quad.length; i += 1) ctx.lineTo(quad[i].x, quad[i].y);
    ctx.closePath();
    ctx.clip();
    const cover = Math.max(bbox.w / item.w, bbox.h / item.h);
    const scale = cover * transform.zoom;
    const dw = item.w * scale;
    const dh = item.h * scale;
    const cx = bbox.x + bbox.w / 2 + transform.panX * bbox.w;
    const cy = bbox.y + bbox.h / 2 + transform.panY * bbox.h;
    ctx.drawImage(item.bitmap, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  }
}

/* 分格槽：沿内部边线擦出均匀缝隙 */
function paintComicGutters(ctx, layout, useBg) {
  if (layout.gapPx <= 0) return;
  ctx.save();
  ctx.lineWidth = layout.gapPx;
  ctx.lineCap = 'butt';
  if (useBg) {
    ctx.strokeStyle = state.bg;
  } else {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = '#000';
  }
  ctx.beginPath();
  for (let r = 1; r < layout.rows; r += 1) {
    for (let c = 0; c < layout.cols; c += 1) {
      const a = comicNodePx(state.comic.nodes[r][c], layout);
      const b = comicNodePx(state.comic.nodes[r][c + 1], layout);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
  }
  for (let c = 1; c < layout.cols; c += 1) {
    for (let r = 0; r < layout.rows; r += 1) {
      const a = comicNodePx(state.comic.nodes[r][c], layout);
      const b = comicNodePx(state.comic.nodes[r + 1][c], layout);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function paintLayout(ctx, layout, useBg) {
  if (useBg) {
    ctx.fillStyle = state.bg;
    ctx.fillRect(0, 0, layout.width, layout.height);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (layout.kind !== 'comic') {
    for (const cell of layout.cells) {
      ctx.drawImage(cell.item.bitmap, cell.x, cell.y, cell.w, cell.h);
    }
    return;
  }

  paintComicCells(ctx, layout);
  paintComicGutters(ctx, layout, useBg);
}

/* 手柄显示位置向画布内收，避免贴边被裁掉一半 */
function clampHandlePx(p, layout) {
  const pad = Math.min(7, layout.width / 2, layout.height / 2);
  return { x: clamp(p.x, pad, layout.width - pad), y: clamp(p.y, pad, layout.height - pad) };
}

/* 预览中的可拖拽手柄，不进入导出 */
function drawComicHandles(ctx, layout) {
  const { nodes, rows, cols } = state.comic;
  if (!nodes.length) return;
  const dark = theme === 'dark';
  const fill = dark ? 'rgba(25,26,22,0.94)' : 'rgba(255,255,255,0.94)';
  const accent = dark ? '#a8b99f' : '#6f8269';
  const isActive = (key) => (comicDrag ? comicDrag.key === key : comicHover === key);

  ctx.save();
  const dot = (p, key, radius) => {
    const active = isActive(key);
    ctx.beginPath();
    ctx.arc(p.x, p.y, active ? radius + 2 : radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = active ? 2.4 : 1.5;
    ctx.strokeStyle = accent;
    ctx.stroke();
  };

  for (let r = 1; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const a = comicNodePx(nodes[r][c], layout);
      const b = comicNodePx(nodes[r][c + 1], layout);
      dot(clampHandlePx({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, layout), `h-${r}-${c}`, 3.4);
    }
  }
  for (let c = 1; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const a = comicNodePx(nodes[r][c], layout);
      const b = comicNodePx(nodes[r + 1][c], layout);
      dot(clampHandlePx({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, layout), `v-${r}-${c}`, 3.4);
    }
  }
  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= cols; c += 1) {
      if ((r === 0 || r === rows) && (c === 0 || c === cols)) continue;
      dot(clampHandlePx(comicNodePx(nodes[r][c], layout), layout), `n-${r}-${c}`, 4.6);
    }
  }
  ctx.restore();
}

/* 空栏位与拖放目标提示，仅预览显示 */
function drawComicSlotHints(ctx, layout) {
  const dark = theme === 'dark';
  const accent = dark ? 'rgba(168,185,159,0.85)' : 'rgba(111,130,105,0.8)';
  const soft = dark ? 'rgba(168,185,159,0.16)' : 'rgba(111,130,105,0.1)';
  const badgeFill = dark ? 'rgba(25,26,22,0.92)' : 'rgba(255,255,255,0.92)';

  const pathQuad = (quad) => {
    ctx.beginPath();
    ctx.moveTo(quad[0].x, quad[0].y);
    for (let i = 1; i < quad.length; i += 1) ctx.lineTo(quad[i].x, quad[i].y);
    ctx.closePath();
  };

  const target = comicDropTarget != null ? layout.cells[comicDropTarget] : null;
  if (target) {
    ctx.save();
    pathQuad(target.quad);
    ctx.fillStyle = soft;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = accent;
    ctx.stroke();
    ctx.restore();
  }

  if (comicDrag && comicDrag.type === 'slot') {
    const source = layout.cells[comicDrag.from];
    if (source) {
      ctx.save();
      pathQuad(source.quad);
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = accent;
      ctx.stroke();
      ctx.restore();
    }
  }

  for (const cell of layout.cells) {
    if (cell.item) continue;
    ctx.save();
    pathQuad(cell.quad);
    if (target !== cell) {
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = accent;
      ctx.stroke();
    }
    if (cell.bbox.w >= 46 && cell.bbox.h >= 46) {
      const cx = cell.bbox.x + cell.bbox.w / 2;
      const cy = cell.bbox.y + cell.bbox.h / 2;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fillStyle = badgeFill;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = accent;
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.font = '600 12px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(cell.index + 1), cx, cy + 0.5);
    }
    ctx.restore();
  }
}

function distToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (!len2) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / len2, 0, 1);
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

function hitComicHandle(p, layout) {
  const { nodes, rows, cols } = state.comic;
  if (!nodes.length) return null;
  let best = null;
  const consider = (distance, limit, hit) => {
    if (distance <= limit && (!best || distance < best.d)) best = { ...hit, d: distance };
  };

  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= cols; c += 1) {
      if ((r === 0 || r === rows) && (c === 0 || c === cols)) continue;
      const pt = clampHandlePx(comicNodePx(nodes[r][c], layout), layout);
      consider(Math.hypot(p.x - pt.x, p.y - pt.y), 10, { kind: 'node', key: `n-${r}-${c}`, r, c });
    }
  }
  if (best) return best;

  for (let r = 1; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const a = comicNodePx(nodes[r][c], layout);
      const b = comicNodePx(nodes[r][c + 1], layout);
      consider(distToSegment(p, a, b), 6, { kind: 'edge', key: `h-${r}-${c}`, a: { r, c }, b: { r, c: c + 1 } });
    }
  }
  for (let c = 1; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const a = comicNodePx(nodes[r][c], layout);
      const b = comicNodePx(nodes[r + 1][c], layout);
      consider(distToSegment(p, a, b), 6, { kind: 'edge', key: `v-${r}-${c}`, a: { r, c }, b: { r: r + 1, c } });
    }
  }
  return best;
}

function pointInPoly(p, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const xi = pts[i].x;
    const yi = pts[i].y;
    const xj = pts[j].x;
    const yj = pts[j].y;
    const intersect = yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function comicPanelIndex(p, layout) {
  for (let i = 0; i < layout.cells.length; i += 1) {
    if (pointInPoly(p, layout.cells[i].quad)) return i;
  }
  return -1;
}

function comicMetrics() {
  if (state.mode !== 'comic' || !lastPreview || lastPreview.kind !== 'comic') return null;
  const rect = el.previewCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  return {
    rect,
    width: lastPreview.width,
    height: lastPreview.height,
    sx: lastPreview.width / rect.width,
    sy: lastPreview.height / rect.height,
  };
}

function comicEventPoint(e, metrics) {
  return {
    x: (e.clientX - metrics.rect.left) * metrics.sx,
    y: (e.clientY - metrics.rect.top) * metrics.sy,
  };
}

function endComicDrag(e) {
  if (!comicDrag) return;
  const drag = comicDrag;
  const target = comicDropTarget;
  comicDrag = null;
  comicHover = null;
  comicDropTarget = null;
  el.previewCanvas.style.cursor = 'default';
  if (
    e &&
    e.pointerId != null &&
    typeof el.previewCanvas.hasPointerCapture === 'function' &&
    el.previewCanvas.hasPointerCapture(e.pointerId)
  ) {
    el.previewCanvas.releasePointerCapture(e.pointerId);
  }
  if (
    e &&
    e.type === 'pointerup' &&
    drag.type === 'slot' &&
    target != null &&
    target >= 0 &&
    target !== drag.from &&
    assignComicSlot(drag.itemId, target)
  ) {
    const item = state.items.find((it) => it.id === drag.itemId);
    toast(`「${item ? item.name : '图片'}」已移到第 ${target + 1} 格`);
  }
  scheduleRender();
}

/* ---------- 漫画交互 ---------- */

el.previewCanvas.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'comic' || !state.items.length) return;
  if (e.button !== 0 && e.button !== 2) return;
  const metrics = comicMetrics();
  if (!metrics) return;
  const p = comicEventPoint(e, metrics);

  if (e.button === 0) {
    const hit = hitComicHandle(p, lastPreview);
    if (hit) {
      e.preventDefault();
      if (hit.kind === 'node') {
        const node = state.comic.nodes[hit.r][hit.c];
        comicDrag = {
          type: 'node',
          key: hit.key,
          r: hit.r,
          c: hit.c,
          start: p,
          origin: { x: node.x, y: node.y },
        };
      } else {
        const a = state.comic.nodes[hit.a.r][hit.a.c];
        const b = state.comic.nodes[hit.b.r][hit.b.c];
        const pa = comicNodePx(a, lastPreview);
        const pb = comicNodePx(b, lastPreview);
        const nx = -(pb.y - pa.y);
        const ny = pb.x - pa.x;
        const len = Math.hypot(nx, ny) || 1;
        comicDrag = {
          type: 'edge',
          key: hit.key,
          a: { ...hit.a },
          b: { ...hit.b },
          start: p,
          originA: { x: a.x, y: a.y },
          originB: { x: b.x, y: b.y },
          normal: { x: nx / len, y: ny / len },
        };
      }
      comicHover = hit.key;
      el.previewCanvas.style.cursor = 'grabbing';
      el.previewCanvas.setPointerCapture(e.pointerId);
      scheduleRender();
      return;
    }
  }

  const index = comicPanelIndex(p, lastPreview);
  if (index === -1) return;
  const cell = lastPreview.cells[index];
  if (!cell || !cell.item) return;
  e.preventDefault();

  if (e.button === 0) {
    comicDrag = {
      type: 'slot',
      key: null,
      itemId: cell.item.id,
      from: index,
      start: p,
    };
    comicDropTarget = index;
    scheduleRender();
  } else {
    comicDrag = {
      type: 'image',
      key: null,
      index,
      start: p,
      origin: { x: cell.transform.panX, y: cell.transform.panY },
      bbox: cell.bbox,
    };
  }
  el.previewCanvas.style.cursor = 'grabbing';
  el.previewCanvas.setPointerCapture(e.pointerId);
});

el.previewCanvas.addEventListener('pointermove', (e) => {
  if (state.mode !== 'comic' || !state.items.length || !lastPreview) return;
  const metrics = comicMetrics();
  if (!metrics) return;
  const p = comicEventPoint(e, metrics);

  if (comicDrag) {
    e.preventDefault();
    if (comicDrag.type === 'node') {
      const nx = comicDrag.origin.x + (p.x - comicDrag.start.x) / metrics.width;
      const ny = comicDrag.origin.y + (p.y - comicDrag.start.y) / metrics.height;
      state.comic.nodes[comicDrag.r][comicDrag.c] = constrainComicNode(comicDrag.r, comicDrag.c, nx, ny);
      scheduleRender();
      return;
    }
    if (comicDrag.type === 'edge') {
      const proj =
        (p.x - comicDrag.start.x) * comicDrag.normal.x + (p.y - comicDrag.start.y) * comicDrag.normal.y;
      const dx = (comicDrag.normal.x * proj) / metrics.width;
      const dy = (comicDrag.normal.y * proj) / metrics.height;
      state.comic.nodes[comicDrag.a.r][comicDrag.a.c] = constrainComicNode(
        comicDrag.a.r,
        comicDrag.a.c,
        comicDrag.originA.x + dx,
        comicDrag.originA.y + dy
      );
      state.comic.nodes[comicDrag.b.r][comicDrag.b.c] = constrainComicNode(
        comicDrag.b.r,
        comicDrag.b.c,
        comicDrag.originB.x + dx,
        comicDrag.originB.y + dy
      );
      scheduleRender();
      return;
    }
    if (comicDrag.type === 'slot') {
      const index = comicPanelIndex(p, lastPreview);
      if (index !== comicDropTarget) {
        comicDropTarget = index;
        scheduleRender();
      }
      return;
    }
    if (comicDrag.type === 'image') {
      const cell = lastPreview.cells[comicDrag.index];
      if (cell) {
        const t = cell.transform;
        t.panX = comicDrag.origin.x + (p.x - comicDrag.start.x) / Math.max(1, comicDrag.bbox.w);
        t.panY = comicDrag.origin.y + (p.y - comicDrag.start.y) / Math.max(1, comicDrag.bbox.h);
        clampComicPan(cell.item, comicDrag.bbox, t);
        scheduleRender();
      }
      return;
    }
  }

  const hit = hitComicHandle(p, lastPreview);
  const hoverKey = hit ? hit.key : null;
  if (hoverKey !== comicHover) {
    comicHover = hoverKey;
    scheduleRender();
  }
  const hoverPanel = hit ? -1 : comicPanelIndex(p, lastPreview);
  if (hit) el.previewCanvas.style.cursor = 'grab';
  else if (hoverPanel !== -1 && lastPreview.cells[hoverPanel].item) {
    el.previewCanvas.style.cursor = 'grab';
  } else {
    el.previewCanvas.style.cursor = 'default';
  }
});

el.previewCanvas.addEventListener('pointerup', endComicDrag);
el.previewCanvas.addEventListener('pointercancel', endComicDrag);

el.previewCanvas.addEventListener('pointerleave', () => {
  if (comicDrag) return;
  if (comicHover) {
    comicHover = null;
    scheduleRender();
  }
  el.previewCanvas.style.cursor = '';
});

el.previewCanvas.addEventListener('contextmenu', (e) => {
  if (state.mode === 'comic') e.preventDefault();
});

el.previewCanvas.addEventListener(
  'wheel',
  (e) => {
    if (state.mode !== 'comic' || !state.items.length || !lastPreview) return;
    const metrics = comicMetrics();
    if (!metrics) return;
    const p = comicEventPoint(e, metrics);
    const index = comicPanelIndex(p, lastPreview);
    if (index === -1) return;
    e.preventDefault();

    const cell = lastPreview.cells[index];
    if (!cell || !cell.item) return;
    const { item, bbox, transform: t } = cell;
    const nextZoom = clamp(t.zoom * Math.exp(-e.deltaY * 0.0015), 0.2, 8);
    if (Math.abs(nextZoom - t.zoom) < 1e-4) return;

    const cover = Math.max(bbox.w / item.w, bbox.h / item.h);
    const s = cover * t.zoom;
    const bx = bbox.x + bbox.w / 2;
    const by = bbox.y + bbox.h / 2;
    const ux = (p.x - (bx + t.panX * bbox.w)) / s;
    const uy = (p.y - (by + t.panY * bbox.h)) / s;
    const ns = cover * nextZoom;
    t.zoom = nextZoom;
    t.panX = (p.x - ux * ns - bx) / bbox.w;
    t.panY = (p.y - uy * ns - by) / bbox.h;
    clampComicPan(item, bbox, t);
    scheduleRender();
  },
  { passive: false }
);

el.previewCanvas.addEventListener('dblclick', (e) => {
  if (state.mode !== 'comic' || !state.items.length || !lastPreview) return;
  const metrics = comicMetrics();
  if (!metrics) return;
  const p = comicEventPoint(e, metrics);
  if (hitComicHandle(p, lastPreview)) return;
  const index = comicPanelIndex(p, lastPreview);
  if (index === -1) return;
  const cell = lastPreview.cells[index];
  if (!cell || !cell.item) return;
  const t = cell.transform;
  t.zoom = 1;
  t.panX = 0;
  t.panY = 0;
  scheduleRender();
  toast('已恢复该格图片位置');
});

/* 缩略图拖到画布格子 */
el.previewCanvas.addEventListener('dragover', (e) => {
  if (state.mode !== 'comic' || dragThumbId == null) return;
  const metrics = comicMetrics();
  if (!metrics) return;
  const index = comicPanelIndex(comicEventPoint(e, metrics), lastPreview);
  if (index === -1) {
    if (comicDropTarget != null) {
      comicDropTarget = null;
      scheduleRender();
    }
    return;
  }
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
  if (index !== comicDropTarget) {
    comicDropTarget = index;
    scheduleRender();
  }
});

el.previewCanvas.addEventListener('dragleave', () => {
  if (comicDropTarget != null) {
    comicDropTarget = null;
    scheduleRender();
  }
});

el.previewCanvas.addEventListener('drop', (e) => {
  if (state.mode !== 'comic' || dragThumbId == null) return;
  const metrics = comicMetrics();
  if (!metrics) return;
  e.preventDefault();
  const index = comicPanelIndex(comicEventPoint(e, metrics), lastPreview);
  const id = Number(dragThumbId);
  comicDropTarget = null;
  if (index === -1 || !Number.isFinite(id)) return;
  if (assignComicSlot(id, index)) {
    const item = state.items.find((it) => it.id === id);
    toast(`「${item ? item.name : '图片'}」已放到第 ${index + 1} 格`);
  }
  scheduleRender();
});

/* ---------- 预览 ---------- */

function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    renderPreview();
  });
}

function renderPreview() {
  const canvas = el.previewCanvas;
  updateGridHint();
  const layout = buildLayout(1);

  if (!layout) {
    lastPreview = null;
    comicHover = null;
    canvas.hidden = true;
    el.emptyState.hidden = false;
    el.previewChip.textContent = '—';
    updateMeta(null, 1);
    return;
  }

  el.emptyState.hidden = true;
  canvas.hidden = false;

  const availW = Math.max(60, el.dropZone.clientWidth - 56);
  const availH = Math.max(60, el.dropZone.clientHeight - 56);
  const fit = Math.min(availW / layout.width, availH / layout.height, 1);
  const preview = fit >= 0.999 ? layout : buildLayout(fit);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(preview.width * dpr));
  canvas.height = Math.max(1, Math.round(preview.height * dpr));
  canvas.style.width = `${preview.width}px`;
  canvas.style.height = `${preview.height}px`;

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, preview.width, preview.height);

  paintLayout(ctx, preview, !state.transparent);
  if (state.mode === 'comic') {
    drawComicSlotHints(ctx, preview);
    drawComicHandles(ctx, preview);
  }

  lastPreview = preview;
  el.previewChip.textContent = `${Math.round(fit * 100)}%`;
  updateMeta(layout, fit);
}

function updateGridHint() {
  if (state.mode === 'comic') {
    ensureComicSlots();
    const cap = state.comic.rows * state.comic.cols;
    const placed = state.comic.slots.filter((id) => id != null).length;
    const unplaced = Math.max(0, state.items.length - placed);
    const base = `${state.comic.rows} 行 × ${state.comic.cols} 列 · 已放置 ${placed}/${cap} 格`;
    el.gridHint.classList.toggle('is-warn', unplaced > 0);
    el.gridHint.textContent =
      unplaced > 0 ? `${base}，还有 ${unplaced} 张未放置，拖缩略图到格子` : `${base}，拖缩略图到格子可调整`;
    return;
  }
  if (state.mode !== 'grid') return;
  const cap = state.rows * state.cols;
  const count = state.items.length;
  const base = `${state.rows} 行 × ${state.cols} 列 · 共 ${cap} 格`;
  el.gridHint.classList.toggle('is-warn', count > cap);
  if (!count) el.gridHint.textContent = base;
  else if (count > cap) el.gridHint.textContent = `${base}，仅显示前 ${cap} 张，还有 ${count - cap} 张未放入`;
  else el.gridHint.textContent = `${base}，已用 ${count} 格`;
}

function updateMeta(layout, fit) {
  const count = state.items.length;
  if (state.mode === 'comic') {
    const placed = state.comic.slots.filter((id) => id != null).length;
    el.stripCount.textContent = `共 ${count} 张 · 已放置 ${placed}`;
  } else {
    el.stripCount.textContent = `共 ${count} 张`;
  }

  if (!layout) {
    el.sizeReadout.textContent = '未导入图片';
    el.outputDims.textContent = '—';
    el.exportBtn.disabled = true;
    return;
  }

  const dims = `${layout.width.toLocaleString('zh-CN')} × ${layout.height.toLocaleString('zh-CN')} px`;
  el.sizeReadout.textContent = `${count} 张 · ${dims}`;
  el.outputDims.textContent = `${layout.width} × ${layout.height}`;
  el.exportBtn.disabled = exporting;
  if (fit < 0.999) el.previewChip.title = `当前按 ${Math.round(fit * 100)}% 缩放预览，导出为原始尺寸`;
  else el.previewChip.removeAttribute('title');
}

/* ---------- 缩略图 ---------- */

function renderFilmstrip() {
  if (state.mode === 'comic') ensureComicSlots();
  if (!state.items.length) {
    el.filmstrip.innerHTML = '<p class="strip-empty">暂无图片，导入后会在这里按顺序排列</p>';
    return;
  }

  el.filmstrip.innerHTML = state.items
    .map((item, index) => {
      const safeName = esc(item.name);
      const comic = state.mode === 'comic';
      const slot = comic ? comicSlotOf(item.id) : index;
      const badge = slot === -1 ? '—' : String(slot + 1);
      const badgeTitle = comic
        ? slot === -1
          ? '未放置，拖到画布格子'
          : `第 ${slot + 1} 格`
        : `第 ${index + 1} 张`;
      return `
        <div class="thumb" draggable="true" data-id="${item.id}">
          <div class="thumb-media"><img src="${item.url}" alt="" /></div>
          <span class="thumb-index" title="${badgeTitle}">${badge}</span>
          <button class="thumb-remove" type="button" title="移除这张" aria-label="移除 ${safeName}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">
              <path d="M5 5l14 14M19 5L5 19"/>
            </svg>
          </button>
          <span class="thumb-name" title="${safeName} · ${item.w}×${item.h}">${safeName}</span>
        </div>`;
    })
    .join('');
}

function removeItem(id) {
  const index = state.items.findIndex((it) => String(it.id) === String(id));
  if (index === -1) return;
  const [removed] = state.items.splice(index, 1);
  URL.revokeObjectURL(removed.url);
  state.comic.transforms.delete(removed.id);
  renderFilmstrip();
  scheduleRender();
}

function clearAll() {
  if (!state.items.length) return;
  state.items.forEach((it) => URL.revokeObjectURL(it.url));
  state.items = [];
  state.comic.transforms.clear();
  state.comic.slots = [];
  renderFilmstrip();
  scheduleRender();
}

/* ---------- 导出 ---------- */

function exportFileName() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  return `拼接-${state.items.length}张-${stamp}.${state.format === 'jpeg' ? 'jpg' : 'png'}`;
}

async function doExport() {
  if (!state.items.length || exporting) return;

  exporting = true;
  el.exportBtn.disabled = true;
  el.exportBtn.textContent = '生成中…';
  const restoreLabel = () => {
    el.exportBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 4v11m0 0 4-4m-4 4-4-4"/>
        <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>
      </svg>
      下载成图`;
  };

  await new Promise((r) => requestAnimationFrame(() => r()));

  let canvas;
  try {
    let layout = buildLayout(1);
    const LIMIT = 16384;
    const MAX_AREA = 180e6;
    let factor = 1;
    if (layout.width > LIMIT) factor = Math.min(factor, LIMIT / layout.width);
    if (layout.height > LIMIT) factor = Math.min(factor, LIMIT / layout.height);
    if (layout.width * layout.height * factor * factor > MAX_AREA) {
      factor = Math.min(factor, Math.sqrt(MAX_AREA / (layout.width * layout.height)));
    }
    if (factor < 0.999) {
      layout = buildLayout(factor);
      toast('图片过大，已按比例缩小导出');
    }

    canvas = document.createElement('canvas');
    canvas.width = layout.width;
    canvas.height = layout.height;
    const ctx = canvas.getContext('2d');

    const mime = state.format === 'jpeg' ? 'image/jpeg' : 'image/png';
    const useBg = !(state.transparent && mime === 'image/png');
    paintLayout(ctx, layout, useBg);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('画布导出失败'))), mime, state.quality);
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);

    toast(`已导出 ${layout.width} × ${layout.height} · ${(blob.size / 1048576).toFixed(2)} MB`);
  } catch (err) {
    console.error(err);
    toast(`导出失败：${err.message || '未知错误'}`);
  } finally {
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
    exporting = false;
    restoreLabel();
    el.exportBtn.disabled = !state.items.length;
  }
}

/* ---------- 事件绑定 ---------- */

el.pickBtn.addEventListener('click', () => el.fileInput.click());
el.emptyPickBtn.addEventListener('click', () => el.fileInput.click());
el.fileInput.addEventListener('change', async () => {
  const files = el.fileInput.files;
  await addFiles(files);
  el.fileInput.value = '';
});

el.sortNameBtn.addEventListener('click', () => {
  if (state.items.length < 2) return;
  state.items.sort((a, b) => collator.compare(a.name, b.name));
  renderFilmstrip();
  scheduleRender();
});

el.sortTimeBtn.addEventListener('click', () => {
  if (state.items.length < 2) return;
  state.items.sort((a, b) => a.lastModified - b.lastModified || collator.compare(a.name, b.name));
  renderFilmstrip();
  scheduleRender();
});

el.clearBtn.addEventListener('click', clearAll);

el.filmstrip.addEventListener('click', (e) => {
  const btn = e.target.closest('.thumb-remove');
  if (!btn) return;
  removeItem(btn.closest('.thumb').dataset.id);
});

/* 拖动排序 */
el.filmstrip.addEventListener('dragstart', (e) => {
  const thumb = e.target.closest('.thumb');
  if (!thumb) return;
  dragThumbId = thumb.dataset.id;
  thumb.classList.add('is-dragging');
  e.dataTransfer.effectAllowed = 'move';
  try {
    e.dataTransfer.setData('text/plain', dragThumbId);
  } catch (err) {
    /* ignore */
  }
});

el.filmstrip.addEventListener('dragover', (e) => {
  if (!dragThumbId) return;
  e.preventDefault();
  const dragging = el.filmstrip.querySelector('.thumb.is-dragging');
  if (!dragging) return;
  const after = getDragAfterElement(e.clientX);
  if (!after) {
    if (dragging.nextElementSibling) el.filmstrip.appendChild(dragging);
  } else if (after !== dragging) {
    el.filmstrip.insertBefore(dragging, after);
  }
});

el.filmstrip.addEventListener('drop', (e) => {
  if (dragThumbId) e.preventDefault();
});

el.filmstrip.addEventListener('dragend', () => {
  if (!dragThumbId) return;
  dragThumbId = null;
  comicDropTarget = null;
  const order = Array.from(el.filmstrip.querySelectorAll('.thumb')).map((node) => node.dataset.id);
  state.items.sort((a, b) => order.indexOf(String(a.id)) - order.indexOf(String(b.id)));
  renderFilmstrip();
  scheduleRender();
});

function getDragAfterElement(x) {
  const nodes = Array.from(el.filmstrip.querySelectorAll('.thumb:not(.is-dragging)'));
  let closest = { offset: -Infinity, node: null };
  for (const node of nodes) {
    const box = node.getBoundingClientRect();
    const offset = x - (box.left + box.width / 2);
    if (offset < 0 && offset > closest.offset) closest = { offset, node };
  }
  return closest.node;
}

/* 布局 */
function syncModeUI() {
  const comic = state.mode === 'comic';
  const grid = state.mode === 'grid';

  el.gridField.hidden = !(comic || grid);
  el.meshRow.hidden = !comic;
  el.sizeField.hidden = comic;
  el.comicSizeField.hidden = !comic;
  el.sizeLabel.textContent = state.mode === 'v' ? '统一宽度' : comic || grid ? '单元格高度' : '统一高度';
  el.gapHint.textContent = comic
    ? '漫画模式下作为分格线槽宽，0 表示无缝贴边'
    : '仅在间距大于 0 或导出 JPG 时可见';
  el.stageTip.textContent = comic
    ? '左键拖图换格 · 右键拖图平移 · 滚轮缩放 · 双击复位'
    : '拖动下方缩略图可调整拼接顺序';

  if (comic) {
    ensureComicMesh();
    initComicCellSize();
    ensureComicSlots();
    el.rowsInput.max = String(COMIC_MAX_LINES);
    el.colsInput.max = String(COMIC_MAX_LINES);
    el.rowsInput.value = String(state.comic.rows);
    el.colsInput.value = String(state.comic.cols);
    el.cellWInput.value = String(state.comic.cellW);
    el.cellHInput.value = String(state.comic.cellH);
    comicHover = null;
    comicDropTarget = null;
    el.previewCanvas.style.cursor = 'default';
    if (!comicHintShown) {
      comicHintShown = true;
      toast('拖节点/分格线整形；左键拖图换格，右键拖图平移，滚轮缩放，双击复位');
    }
  } else {
    el.rowsInput.max = '30';
    el.colsInput.max = '30';
    if (grid) {
      el.rowsInput.value = String(state.rows);
      el.colsInput.value = String(state.cols);
    }
  }
  renderFilmstrip();
  updateGridHint();
}

el.modeGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.seg');
  if (!btn) return;
  state.mode = btn.dataset.mode;
  el.modeGroup.querySelectorAll('.seg').forEach((b) => b.classList.toggle('is-active', b === btn));
  syncModeUI();
  scheduleRender();
});

/* 行列（宫格 / 漫画共用输入框） */
function activeDims() {
  return state.mode === 'comic' ? state.comic : state;
}

function setGridDim(key, value) {
  const max = state.mode === 'comic' ? COMIC_MAX_LINES : 30;
  const next = clamp(Math.round(value) || 1, 1, max);
  if (state.mode === 'comic') {
    if (next !== state.comic[key]) {
      state.comic[key] = next;
      ensureComicMesh(true);
      renderFilmstrip();
    }
  } else {
    state[key] = next;
  }
  (key === 'rows' ? el.rowsInput : el.colsInput).value = String(next);
  scheduleRender();
}

el.rowsInput.addEventListener('input', () => {
  const value = parseInt(el.rowsInput.value, 10);
  if (!Number.isFinite(value)) return;
  if (state.mode === 'comic') {
    const next = clamp(value, 1, COMIC_MAX_LINES);
    if (next === state.comic.rows) return;
    state.comic.rows = next;
    ensureComicMesh(true);
    renderFilmstrip();
  } else {
    state.rows = clamp(value, 1, 30);
  }
  scheduleRender();
});
el.rowsInput.addEventListener('blur', () => {
  el.rowsInput.value = String(activeDims().rows);
});
el.colsInput.addEventListener('input', () => {
  const value = parseInt(el.colsInput.value, 10);
  if (!Number.isFinite(value)) return;
  if (state.mode === 'comic') {
    const next = clamp(value, 1, COMIC_MAX_LINES);
    if (next === state.comic.cols) return;
    state.comic.cols = next;
    ensureComicMesh(true);
    renderFilmstrip();
  } else {
    state.cols = clamp(value, 1, 30);
  }
  scheduleRender();
});
el.colsInput.addEventListener('blur', () => {
  el.colsInput.value = String(activeDims().cols);
});

el.resetMeshBtn.addEventListener('click', () => {
  if (state.mode !== 'comic') return;
  ensureComicMesh(true);
  scheduleRender();
  toast('分格已重置为均匀网格');
});

/* 统一尺寸 */
el.sizeInput.addEventListener('input', () => {
  const value = parseInt(el.sizeInput.value, 10);
  if (!Number.isFinite(value)) return;
  state.size = clamp(value, 40, 8192);
  scheduleRender();
});
el.sizeInput.addEventListener('blur', () => {
  el.sizeInput.value = String(state.size);
});
/* 漫画单元格尺寸 */
function setComicCell(key, value) {
  const next = clamp(Math.round(value) || 40, 40, 8192);
  state.comic[key] = next;
  (key === 'cellW' ? el.cellWInput : el.cellHInput).value = String(next);
  scheduleRender();
}

el.cellWInput.addEventListener('input', () => {
  const value = parseInt(el.cellWInput.value, 10);
  if (!Number.isFinite(value)) return;
  state.comic.cellW = clamp(value, 40, 8192);
  scheduleRender();
});
el.cellWInput.addEventListener('blur', () => {
  el.cellWInput.value = String(state.comic.cellW || 1440);
});
el.cellHInput.addEventListener('input', () => {
  const value = parseInt(el.cellHInput.value, 10);
  if (!Number.isFinite(value)) return;
  state.comic.cellH = clamp(value, 40, 8192);
  scheduleRender();
});
el.cellHInput.addEventListener('blur', () => {
  el.cellHInput.value = String(state.comic.cellH || 1080);
});

document.querySelectorAll('.step').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.comic) {
      const key = btn.dataset.comic;
      const fallback = key === 'cellW' ? 1440 : 1080;
      setComicCell(key, (state.comic[key] || fallback) + Number(btn.dataset.delta));
      return;
    }
    if (btn.dataset.grid) {
      const dims = activeDims();
      setGridDim(btn.dataset.grid, dims[btn.dataset.grid] + Number(btn.dataset.delta));
      return;
    }
    state.size = clamp(state.size + Number(btn.dataset.step), 40, 8192);
    el.sizeInput.value = String(state.size);
    scheduleRender();
  });
});

/* 间距 */
el.gapRange.addEventListener('input', () => {
  state.gap = Number(el.gapRange.value);
  el.gapOut.textContent = `${state.gap} px`;
  scheduleRender();
});

/* 背景 */
el.bgColor.addEventListener('input', () => {
  state.bg = el.bgColor.value;
  el.bgHex.value = state.bg.toUpperCase();
  scheduleRender();
});
el.bgHex.addEventListener('change', () => {
  const raw = el.bgHex.value.trim().replace(/^#/, '');
  const value = /^[0-9a-f]{6}$/i.test(raw) ? `#${raw.toLowerCase()}` : null;
  if (value) {
    state.bg = value;
    el.bgColor.value = value;
    el.bgHex.value = value.toUpperCase();
    scheduleRender();
  } else {
    el.bgHex.value = state.bg.toUpperCase();
    toast('颜色格式应为 #RRGGBB');
  }
});
el.transparentChk.addEventListener('change', () => {
  state.transparent = el.transparentChk.checked;
  el.bgColor.disabled = state.transparent;
  el.bgHex.disabled = state.transparent;
  scheduleRender();
});

/* 格式 */
el.formatGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.seg');
  if (!btn) return;
  state.format = btn.dataset.format;
  el.formatGroup.querySelectorAll('.seg').forEach((b) => b.classList.toggle('is-active', b === btn));
  el.qualityField.hidden = state.format !== 'jpeg';
});
el.qualityRange.addEventListener('input', () => {
  state.quality = Number(el.qualityRange.value) / 100;
  el.qualityOut.textContent = `${el.qualityRange.value}%`;
});

el.exportBtn.addEventListener('click', doExport);

/* ---------- 全局拖拽导入 ---------- */

const isFileDrag = (e) => dragThumbId == null && Array.from(e.dataTransfer?.types || []).includes('Files');

document.addEventListener('dragenter', (e) => {
  if (!isFileDrag(e)) return;
  e.preventDefault();
  dragDepth += 1;
  el.dropOverlay.classList.add('is-active');
});
document.addEventListener('dragover', (e) => {
  if (!isFileDrag(e)) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
});
document.addEventListener('dragleave', (e) => {
  if (!isFileDrag(e)) return;
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) el.dropOverlay.classList.remove('is-active');
});
document.addEventListener('drop', async (e) => {
  if (!isFileDrag(e)) return;
  e.preventDefault();
  dragDepth = 0;
  el.dropOverlay.classList.remove('is-active');
  const files = await filesFromDataTransfer(e.dataTransfer);
  await addFiles(files);
});

/* ---------- 窗口变化 ---------- */

if (window.ResizeObserver) {
  new ResizeObserver(() => scheduleRender()).observe(el.dropZone);
} else {
  window.addEventListener('resize', scheduleRender);
}

/* ---------- 启动 ---------- */
renderFilmstrip();
scheduleRender();

