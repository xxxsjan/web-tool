<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">Git 图床</span>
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
        aria-label="Git 图床窗口"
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
              title="取消待上传"
              aria-label="取消待上传"
              @click="clearPending"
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
            <span class="app-window__icon" :style="iconStyle('/github-image-host')">
              <span class="app-window__glyph" v-html="iconSvg('/github-image-host')" aria-hidden="true" />
            </span>
            <span>Git 图床</span>
          </div>

          <div class="app-window__meta" data-no-drag>
            <span>Ctrl+V 粘贴上传 · 右键复制外链</span>
          </div>
        </div>

        <!-- 窗口主体 -->
        <div class="app-window__body">
          <div class="github-image-host gh-content">
            <header class="gh-page-header">
              <h1 class="gh-page-title">Git 图床</h1>
              <p class="gh-page-subtitle">
                Ctrl+V 粘贴上传 · 右键复制外链
              </p>
            </header>

    <section
      class="fm-panel flex min-h-[min(72vh,720px)] flex-col overflow-hidden rounded-2xl tool-panel"
      :class="isDragging ? 'ring-2 ring-primary/50' : ''"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <!-- 工具栏：平台 + 操作 -->
      <div class="fm-toolbar flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
        <div class="flex shrink-0 gap-1.5">
          <button
            v-for="opt in providerOptions"
            :key="opt.value"
            type="button"
            class="gh-btn gh-btn--sm"
            :class="{ 'gh-btn--active': activeProvider === opt.value }"
            @click="switchProvider(opt.value)"
          >
            {{ opt.label }}
          </button>
        </div>
        <div class="flex shrink-0 gap-1.5">
          <button
            type="button"
            class="gh-btn gh-btn--sm"
            :disabled="!configReady || loadingRemote"
            @click="fetchRemoteImages"
          >
            <span v-if="loadingRemote" class="loading loading-spinner loading-xs"></span>
            {{ loadingRemote ? '刷新中' : '刷新' }}
          </button>
          <button
            type="button"
            class="gh-btn gh-btn--sm"
            @click="openConfigDialog"
          >
            {{ configReady ? '配置' : '去配置' }}
          </button>
        </div>
      </div>

      <!-- 地址栏 -->
      <div class="fm-pathbar px-3 py-2 sm:px-4">
        <div
          v-if="!configReady"
          class="fm-path-box rounded-lg px-3 py-2 text-xs text-base-content/50"
        >
          尚未配置仓库，请先点击「去配置」
        </div>
        <div
          v-else
          class="fm-path-box flex items-center gap-2 rounded-lg px-2.5 py-1.5"
        >
          <span class="shrink-0 text-xs text-base-content/50">路径</span>
          <span class="hidden shrink-0 font-mono text-xs text-base-content/60 sm:inline">
            {{ activeProfile.owner }}/{{ activeProfile.repo }}@{{ activeProfile.branch }}/
          </span>
          <input
            v-model="pathDraft"
            type="text"
            class="input input-xs h-7 min-w-0 flex-1 bg-transparent px-1 font-mono text-xs"
            placeholder="目录（空为根目录）"
            title="当前目录，回车或失焦保存"
            @change="commitPathEdit"
            @keydown.enter.prevent="blurPathInput"
          />
          <span class="shrink-0 text-[11px] text-base-content/40">
            {{ remoteFetched ? `${remoteImages.length} 项` : '—' }}
          </span>
        </div>
      </div>

      <!-- 次级工具：压缩 + 粘贴提示 / 待上传 -->
      <div
        class="gh-subbar flex flex-nowrap items-center justify-between gap-3 overflow-x-auto px-3 py-2 sm:px-4"
      >
        <div
          class="gh-subbar__controls flex shrink-0 flex-nowrap items-center gap-2 whitespace-nowrap text-xs"
        >
          <label
            class="flex shrink-0 cursor-pointer items-center gap-1.5 text-base-content/70"
          >
            <input
              v-model="compressEnabled"
              type="checkbox"
              class="toggle toggle-xs toggle-primary"
            />
            压缩
          </label>
          <template v-if="compressEnabled">
            <label
              class="flex shrink-0 items-center gap-1 text-base-content/50"
            >
              {{ Math.round(compressQuality * 100) }}%
              <input
                v-model.number="compressQuality"
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                class="range range-primary range-xs w-16"
              />
            </label>
            <span class="shrink-0 text-base-content/50">最大边</span>
            <input
              v-model.number="maxEdge"
              type="number"
              min="0"
              step="100"
              class="input input-xs h-7 w-16 shrink-0 bg-base-200/60"
              title="最大边，0 不限制"
            />
            <span class="shrink-0 text-base-content/50">格式</span>
            <select
              v-model="compressFormat"
              class="select select-xs h-7 min-h-7 w-auto shrink-0 bg-base-200/60"
            >
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP</option>
              <option value="image/png">PNG</option>
            </select>
          </template>
        </div>
        <p class="shrink-0 whitespace-nowrap text-[11px] text-base-content/40">
          {{ isDragging ? '松开以上传到当前目录' : 'Ctrl+V 粘贴到当前目录' }}
        </p>
      </div>

      <!-- 待上传条 -->
      <div
        v-if="pendingFile"
        class="mx-3 mb-2 flex flex-wrap items-center gap-2 rounded-lg border border-primary/35 bg-primary/10 px-3 py-2 sm:mx-4"
      >
        <div class="relative h-10 w-10 shrink-0">
          <img
            v-if="pendingPreview"
            :src="pendingPreview"
            alt=""
            class="h-10 w-10 rounded object-cover"
            :class="{ 'opacity-50': compressing || uploading }"
          />
          <div
            v-if="compressing || uploading"
            class="absolute inset-0 flex items-center justify-center rounded bg-base-300/50"
          >
            <span class="loading loading-spinner loading-xs text-primary"></span>
          </div>
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate text-xs font-medium text-base-content">
            {{ pendingFile.name }}
          </p>
          <p class="text-[11px] text-base-content/50">
            <template v-if="compressing">正在压缩…</template>
            <template v-else-if="uploading">正在上传…</template>
            <template v-else>
              {{ formatBytes(pendingFile.size) }}
              <template v-if="compressedInfo">
                → {{ formatBytes(compressedInfo.size) }}
                <span class="text-success">(−{{ compressedInfo.ratio }}%)</span>
              </template>
            </template>
          </p>
        </div>
        <button
          type="button"
          class="btn btn-primary btn-xs"
          :disabled="uploading || compressing || !configReady"
          @click="uploadImage"
        >
          <span
            v-if="uploading"
            class="loading loading-spinner loading-xs"
          ></span>
          {{ uploading ? '上传中' : '上传' }}
        </button>
        <button
          type="button"
          class="btn btn-ghost btn-xs"
          :disabled="uploading || compressing"
          @click="clearPending"
        >
          取消
        </button>
      </div>

      <div
        v-if="errorMessage"
        class="mx-3 mb-2 whitespace-pre-line rounded-lg bg-error/10 px-3 py-2 text-xs text-error sm:mx-4"
      >
        {{ errorMessage }}
      </div>

      <!-- 内容区 -->
      <div class="relative min-h-0 flex-1 overflow-y-auto px-3 pb-3 sm:px-4">
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="sr-only"
          @change="onFileChange"
        />

        <div
          v-if="loadingRemote && !remoteImages.length"
          class="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 text-sm text-base-content/45"
        >
          <span class="loading loading-spinner loading-md text-primary"></span>
          <p>正在加载仓库图片…</p>
        </div>
        <div
          v-else-if="!configReady"
          class="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 text-sm text-base-content/45"
        >
          <p>请先配置仓库</p>
          <button type="button" class="btn btn-primary btn-sm" @click="openConfigDialog">
            去配置
          </button>
        </div>
        <div
          v-else-if="remoteFetched && !remoteImages.length"
          class="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 text-sm text-base-content/45"
        >
          <p>当前目录为空</p>
          <p class="text-xs text-base-content/35">Ctrl+V 粘贴图片即可上传</p>
          <button
            type="button"
            class="btn btn-ghost btn-xs bg-base-content/5"
            @click="triggerFileInput"
          >
            或选择文件
          </button>
        </div>
        <div
          v-else-if="!remoteFetched"
          class="flex h-full min-h-[240px] items-center justify-center text-sm text-base-content/45"
        >
          点击「刷新」加载当前目录
        </div>
        <template v-else>
          <!-- 视图切换：紧贴数据表格上方 -->
          <div class="sticky top-0 z-[5] -mx-3 bg-base-100/95 px-3 py-2 backdrop-blur-sm sm:-mx-4 sm:px-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] text-base-content/40">
                共 {{ remoteImages.length }} 项
              </span>
              <div
                class="join overflow-hidden border border-base-content/10 bg-base-content/5"
                title="切换展示形式"
              >
                <button
                  type="button"
                  class="btn join-item btn-xs border-0"
                  :class="
                    viewMode === 'grid'
                      ? 'btn-primary'
                      : 'btn-ghost hover:bg-base-content/10'
                  "
                  @click="setViewMode('grid')"
                >
                  <span class="text-sm leading-none">▦</span>
                  <span class="hidden sm:inline">九宫格</span>
                </button>
                <button
                  type="button"
                  class="btn join-item btn-xs border-0"
                  :class="
                    viewMode === 'list'
                      ? 'btn-primary'
                      : 'btn-ghost hover:bg-base-content/10'
                  "
                  @click="setViewMode('list')"
                >
                  <span class="text-sm leading-none">☰</span>
                  <span class="hidden sm:inline">列表</span>
                </button>
              </div>
            </div>
          </div>
          <ul
            v-if="viewMode === 'grid'"
            class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
            :class="{ 'opacity-50 pointer-events-none': loadingRemote }"
          >
          <li
            v-for="item in remoteImages"
            :key="item.path"
            class="fm-card overflow-hidden rounded-xl transition-colors"
          >
            <div
              class="aspect-square cursor-context-menu bg-base-200/40"
              @contextmenu.prevent="openImageMenu($event, item)"
            >
              <img
                :src="previewUrl(item)"
                :alt="item.name"
                class="h-full w-full object-contain"
                loading="lazy"
                referrerpolicy="no-referrer"
                @error="onPreviewError"
              />
            </div>
            <div class="space-y-0.5 px-2 py-2">
              <p class="truncate text-xs font-medium text-base-content" :title="item.name">
                {{ item.name }}
              </p>
              <p class="text-[10px] text-base-content/40">
                {{ item.size ? formatBytes(item.size) : '—' }}
              </p>
            </div>
          </li>
        </ul>
        <ul
          v-else
          class="flex flex-col gap-1.5"
          :class="{ 'opacity-50 pointer-events-none': loadingRemote }"
        >
          <li
            v-for="item in remoteImages"
            :key="item.path"
            class="fm-card flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors sm:gap-3 sm:px-3"
            @contextmenu.prevent="openImageMenu($event, item)"
          >
            <div
              class="h-11 w-11 shrink-0 cursor-pointer overflow-hidden rounded-lg bg-base-200/40"
              @click="openImagePreview(item)"
            >
              <img
                :src="previewUrl(item)"
                :alt="item.name"
                class="h-full w-full object-cover"
                loading="lazy"
                referrerpolicy="no-referrer"
                @error="onPreviewError"
              />
            </div>
            <div class="min-w-0 flex-1">
              <p
                class="truncate text-xs font-medium text-base-content sm:text-sm"
                :title="item.name"
              >
                {{ item.name }}
              </p>
              <p class="truncate font-mono text-[10px] text-base-content/40 sm:text-[11px]" :title="item.path">
                {{ item.path }} · {{ item.size ? formatBytes(item.size) : '—' }}
              </p>
            </div>
            <div class="flex shrink-0 items-center gap-1">
              <button
                type="button"
                class="btn btn-ghost btn-xs"
                title="复制 Markdown"
                @click="copyItemLink(item, 'markdown')"
              >
                MD
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-xs"
                title="复制 Raw 直链"
                @click="copyItemLink(item, 'raw')"
              >
                Raw
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-xs"
                title="在新标签页打开"
                @click="openImagePreview(item)"
              >
                打开
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error hover:bg-error/10"
                title="删除"
                :disabled="deletingId === item.id"
                @click="deleteImage(item)"
              >
                <span
                  v-if="deletingId === item.id"
                  class="loading loading-spinner loading-xs"
                ></span>
                <template v-else>删除</template>
              </button>
            </div>
          </li>
        </ul>
        </template>

        <div
          v-if="loadingRemote && remoteImages.length"
          class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-base-100/55 backdrop-blur-[1px]"
        >
          <div
            class="flex items-center gap-2 rounded-full border border-app bg-base-100/95 px-4 py-2 text-sm text-base-content/70 shadow-md"
          >
            <span class="loading loading-spinner loading-sm text-primary"></span>
            刷新中…
          </div>
        </div>

        <div
          v-if="isDragging"
          class="pointer-events-none absolute inset-2 z-20 flex items-center justify-center rounded-xl bg-primary/15 text-sm font-medium text-primary"
        >
          松开以上传到当前目录
        </div>
      </div>
    </section>

    <!-- 图片右键菜单 -->
    <teleport to="body">
      <div
        v-if="imageMenu.visible"
        class="image-ctx-menu fixed z-[4000] min-w-[11rem] overflow-hidden rounded-xl bg-base-100 py-1 shadow-xl"
        :style="{ left: `${imageMenu.x}px`, top: `${imageMenu.y}px` }"
        @click.stop
      >
        <button
          type="button"
          class="flex w-full px-3 py-2 text-left text-sm text-base-content hover:bg-base-content/8"
          @click="onMenuOpenImage"
        >
          打开这个图片
        </button>
        <div class="my-1 h-px bg-base-content/8"></div>
        <button
          v-for="opt in linkTypeOptions"
          :key="opt.key"
          type="button"
          class="flex w-full px-3 py-2 text-left text-sm text-base-content hover:bg-base-content/8"
          @click="onMenuCopyLink(opt.key)"
        >
          复制{{ opt.label }}
        </button>
        <div class="my-1 h-px bg-base-content/8"></div>
        <button
          type="button"
          class="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-error hover:bg-error/10 disabled:opacity-50"
          :disabled="!imageMenu.item || deletingId === imageMenu.item.id || !configReady"
          @click="onMenuDelete"
        >
          <span
            v-if="imageMenu.item && deletingId === imageMenu.item.id"
            class="loading loading-spinner loading-xs"
          ></span>
          {{
            imageMenu.item && deletingId === imageMenu.item.id
              ? '删除中…'
              : '删除'
          }}
        </button>
      </div>
    </teleport>

    <el-dialog
      v-model="showConfigDialog"
      title="仓库配置"
      width="min(92vw, 520px)"
      align-center
      destroy-on-close
      append-to-body
      class="github-host-config-dialog"
      @closed="onConfigDialogClosed"
    >
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <p class="mb-1.5 text-xs text-base-content/60">
            配置平台（两套配置互不影响）
          </p>
          <div class="flex gap-2">
            <button
              v-for="opt in providerOptions"
              :key="opt.value"
              type="button"
              class="btn btn-sm flex-1"
              :class="
                draftProvider === opt.value
                  ? 'btn-primary'
                  : 'btn-ghost bg-base-content/5 hover:bg-base-content/10'
              "
              @click="draftProvider = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>
        <label class="form-control sm:col-span-2">
          <span class="mb-1 text-xs text-base-content/60">{{
            tokenFieldLabel
          }}</span>
          <input
            v-model="drafts[draftProvider].token"
            type="password"
            class="input input-sm w-full bg-base-200/60"
            :placeholder="tokenPlaceholder"
            autocomplete="off"
          />
        </label>
        <label class="form-control">
          <span class="mb-1 text-xs text-base-content/60">Owner</span>
          <input
            v-model="drafts[draftProvider].owner"
            type="text"
            class="input input-sm w-full bg-base-200/60"
            :placeholder="draftProvider === 'gitee' ? '用户名' : 'xxxsjan'"
          />
        </label>
        <label class="form-control">
          <span class="mb-1 text-xs text-base-content/60">Repo</span>
          <input
            v-model="drafts[draftProvider].repo"
            type="text"
            class="input input-sm w-full bg-base-200/60"
            :placeholder="draftProvider === 'gitee' ? '仓库名' : 'pic-bed'"
          />
        </label>
        <label class="form-control">
          <span class="mb-1 text-xs text-base-content/60">Branch</span>
          <input
            v-model="drafts[draftProvider].branch"
            type="text"
            class="input input-sm w-full bg-base-200/60"
            :placeholder="draftProvider === 'gitee' ? 'master' : 'main'"
          />
        </label>
        <label class="form-control">
          <span class="mb-1 text-xs text-base-content/60">目录路径</span>
          <input
            v-model="drafts[draftProvider].path"
            type="text"
            class="input input-sm w-full bg-base-200/60"
            placeholder="fromtool"
          />
        </label>
        <p
          class="sm:col-span-2 text-[11px] leading-relaxed text-base-content/40"
        >
          {{ tokenHelpText }}
        </p>
      </div>
      <template #footer>
        <div class="flex justify-end gap-2">
          <button
            type="button"
            class="btn btn-ghost btn-sm bg-base-content/5 hover:bg-base-content/10"
            @click="showConfigDialog = false"
          >
            取消
          </button>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            @click="saveConfigDialog"
          >
            保存
          </button>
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

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  tool: true,
  title: 'Git图床',
  icon: 'cloud',
  group: '工具',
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

const STORAGE_KEY = 'web-tool-github-image-host';

type Provider = 'github' | 'gitee';
type LinkKey = 'cdn' | 'raw' | 'page' | 'markdown';
type ViewMode = 'grid' | 'list';

type RepoProfile = {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  path: string;
};

type UploadResult = {
  id: string;
  name: string;
  path: string;
  sha: string;
  size?: number;
  cdn: string;
  raw: string;
  page: string;
};

type CompressedInfo = {
  size: number;
  ratio: number;
  blob: Blob;
  ext: string;
};

const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|bmp|svg|ico|avif)$/i;

const providerOptions: { value: Provider; label: string }[] = [
  { value: 'github', label: 'GitHub' },
  { value: 'gitee', label: 'Gitee' },
];

function emptyProfile(provider: Provider): RepoProfile {
  return {
    token: '',
    owner: '',
    repo: '',
    branch: provider === 'gitee' ? 'master' : 'main',
    path: 'fromtool',
  };
}

const showConfigDialog = ref(false);
const activeProvider = ref<Provider>('github');
const draftProvider = ref<Provider>('github');
const viewMode = ref<ViewMode>('grid');
const profiles = reactive<Record<Provider, RepoProfile>>({
  github: emptyProfile('github'),
  gitee: emptyProfile('gitee'),
});
const drafts = reactive<Record<Provider, RepoProfile>>({
  github: emptyProfile('github'),
  gitee: emptyProfile('gitee'),
});

const compressEnabled = ref(true);
const compressQuality = ref(0.8);
const maxEdge = ref(1920);
const compressFormat = ref<'image/webp' | 'image/jpeg' | 'image/png'>(
  'image/jpeg',
);

const fileInput = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const pendingFile = ref<File | null>(null);
const pendingPreview = ref('');
const compressedInfo = ref<CompressedInfo | null>(null);
const uploading = ref(false);
const compressing = ref(false);
const loadingRemote = ref(false);
const remoteFetched = ref(false);
const deletingId = ref('');
const errorMessage = ref('');
const remoteImages = ref<UploadResult[]>([]);
const imageMenu = reactive<{
  visible: boolean;
  x: number;
  y: number;
  item: UploadResult | null;
}>({
  visible: false,
  x: 0,
  y: 0,
  item: null,
});

const activeProfile = computed(() => profiles[activeProvider.value]);
const isGitee = computed(() => activeProvider.value === 'gitee');
const providerLabel = computed(() => (isGitee.value ? 'Gitee' : 'GitHub'));
const pathDraft = ref('fromtool');

const linkTypeOptions = computed(() => {
  if (isGitee.value) {
    return [
      { key: 'raw' as const, label: 'Raw' },
      { key: 'page' as const, label: 'Gitee' },
      { key: 'markdown' as const, label: 'Markdown' },
    ];
  }
  return [
    { key: 'cdn' as const, label: 'jsDelivr' },
    { key: 'raw' as const, label: 'Raw' },
    { key: 'page' as const, label: 'GitHub' },
    { key: 'markdown' as const, label: 'Markdown' },
  ];
});

const tokenFieldLabel = computed(() =>
  draftProvider.value === 'gitee'
    ? 'Gitee 私人令牌（需 projects 权限）'
    : 'GitHub Token（Classic 或 Fine-grained）',
);

const tokenPlaceholder = computed(() =>
  draftProvider.value === 'gitee' ? '私人令牌' : 'ghp_… 或 github_pat_…',
);

const tokenHelpText = computed(() =>
  draftProvider.value === 'gitee'
    ? 'Token 仅保存在本机浏览器。Gitee：设置 → 安全设置 → 私人令牌，勾选 projects 相关权限。上传时在页面顶部切换平台即可。'
    : 'Token 仅保存在本机浏览器。Classic：勾选 repo；Fine-grained：选中目标仓库，Contents 设为 Read and write。上传时在页面顶部切换平台即可。',
);

const configReady = computed(() => {
  const p = activeProfile.value;
  return Boolean(
    p.token.trim() && p.owner.trim() && p.repo.trim() && p.branch.trim(),
  );
});

onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);
  loadConfig();
  pathDraft.value = profiles[activeProvider.value].path;
  if (!configReady.value) {
    showConfigDialog.value = true;
    draftProvider.value = activeProvider.value;
    syncDraftsFromProfiles();
  } else {
    fetchRemoteImages({ silent: true });
  }
  window.addEventListener('paste', onPaste);
  window.addEventListener('click', closeImageMenu);
  window.addEventListener('scroll', closeImageMenu, true);
  window.addEventListener('keydown', onGlobalKeydown);
});

onBeforeUnmount(() => {
  window.clearInterval(clockTimer);
  window.removeEventListener('resize', onResize);
  window.removeEventListener('paste', onPaste);
  window.removeEventListener('click', closeImageMenu);
  window.removeEventListener('scroll', closeImageMenu, true);
  window.removeEventListener('keydown', onGlobalKeydown);
  revokePreview();
});

watch(activeProvider, () => {
  pathDraft.value = profiles[activeProvider.value].path;
});

watch([compressEnabled, compressQuality, maxEdge, compressFormat], () => {
  if (pendingFile.value) prepareFile(pendingFile.value);
});

function cloneProfile(source: RepoProfile): RepoProfile {
  return {
    token: source.token,
    owner: source.owner,
    repo: source.repo,
    branch: source.branch,
    path: source.path,
  };
}

function syncDraftsFromProfiles() {
  drafts.github = cloneProfile(profiles.github);
  drafts.gitee = cloneProfile(profiles.gitee);
}

function isProfileReady(profile: RepoProfile) {
  return Boolean(
    profile.token.trim() &&
    profile.owner.trim() &&
    profile.repo.trim() &&
    profile.branch.trim(),
  );
}

function switchProvider(provider: Provider) {
  if (activeProvider.value === provider) return;
  activeProvider.value = provider;
  pathDraft.value = profiles[provider].path;
  persistConfig();
  remoteImages.value = [];
  remoteFetched.value = false;
  errorMessage.value = '';
  if (configReady.value) {
    fetchRemoteImages({ silent: true });
  }
}

function setViewMode(mode: ViewMode) {
  if (viewMode.value === mode) return;
  viewMode.value = mode;
  persistConfig();
}

function blurPathInput(e: KeyboardEvent) {
  (e.target as HTMLInputElement | null)?.blur();
}

function commitPathEdit() {
  const next = sanitizePath(pathDraft.value);
  pathDraft.value = next;
  if (profiles[activeProvider.value].path === next) return;
  profiles[activeProvider.value].path = next;
  drafts[activeProvider.value].path = next;
  persistConfig();
  remoteImages.value = [];
  remoteFetched.value = false;
  if (configReady.value) {
    fetchRemoteImages({ silent: true });
  }
  ElMessage({
    message: next ? `目录已切换为 ${next}` : '目录已切换为仓库根目录',
    type: 'success',
    duration: 1200,
    showClose: false,
  });
}

function openConfigDialog() {
  draftProvider.value = activeProvider.value;
  syncDraftsFromProfiles();
  showConfigDialog.value = true;
}

function onConfigDialogClosed() {
  syncDraftsFromProfiles();
}

function saveConfigDialog() {
  const current = drafts[draftProvider.value];
  if (!isProfileReady(current)) {
    ElMessage.warning(
      `请完整填写 ${draftProvider.value === 'gitee' ? 'Gitee' : 'GitHub'} 的 Token、Owner、Repo 和 Branch`,
    );
    return;
  }

  profiles.github = {
    ...cloneProfile(drafts.github),
    token: sanitizeToken(drafts.github.token),
    owner: drafts.github.owner.trim(),
    repo: drafts.github.repo.trim(),
    branch: drafts.github.branch.trim(),
    path: sanitizePath(drafts.github.path),
  };
  profiles.gitee = {
    ...cloneProfile(drafts.gitee),
    token: sanitizeToken(drafts.gitee.token),
    owner: drafts.gitee.owner.trim(),
    repo: drafts.gitee.repo.trim(),
    branch: drafts.gitee.branch.trim(),
    path: sanitizePath(drafts.gitee.path),
  };

  pathDraft.value = profiles[activeProvider.value].path;
  persistConfig();
  showConfigDialog.value = false;
  remoteImages.value = [];
  remoteFetched.value = false;
  ElMessage.success('配置已保存');
  if (configReady.value) fetchRemoteImages({ silent: true });
}

function loadConfig() {
  if (typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as any;
    if (parsed.viewMode === 'list' || parsed.viewMode === 'grid') {
      viewMode.value = parsed.viewMode;
    }

    if (parsed?.profiles?.github || parsed?.profiles?.gitee) {
      activeProvider.value =
        parsed.activeProvider === 'gitee' ? 'gitee' : 'github';
      if (parsed.profiles.github) {
        Object.assign(profiles.github, {
          ...emptyProfile('github'),
          ...parsed.profiles.github,
          path: parsed.profiles.github.path ?? 'fromtool',
        });
      }
      if (parsed.profiles.gitee) {
        Object.assign(profiles.gitee, {
          ...emptyProfile('gitee'),
          ...parsed.profiles.gitee,
          path: parsed.profiles.gitee.path ?? 'fromtool',
        });
      }
      return;
    }

    // 兼容旧版单配置
    const provider: Provider = parsed.provider === 'gitee' ? 'gitee' : 'github';
    activeProvider.value = provider;
    Object.assign(profiles[provider], {
      token: parsed.token || '',
      owner: parsed.owner || '',
      repo: parsed.repo || '',
      branch: parsed.branch || (provider === 'gitee' ? 'master' : 'main'),
      path: parsed.path ?? 'fromtool',
    });
  } catch {
    /* ignore */
  }
}

function persistConfig() {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      activeProvider: activeProvider.value,
      viewMode: viewMode.value,
      profiles: {
        github: cloneProfile(profiles.github),
        gitee: cloneProfile(profiles.gitee),
      },
    }),
  );
}

function previewUrl(item: UploadResult) {
  return item.cdn || item.raw;
}

function formatBytes(bytes: number) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** i;
  return `${value < 10 && i > 0 ? value.toFixed(1) : Math.round(value)} ${units[i]}`;
}

function triggerFileInput() {
  if (uploading.value) return;
  fileInput.value?.click();
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (file) prepareFile(file);
}

function onDragEnter() {
  isDragging.value = true;
}
function onDragOver() {
  isDragging.value = true;
}
function onDragLeave() {
  isDragging.value = false;
}
function onDrop(e: DragEvent) {
  isDragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) prepareFile(file);
}
const prefix = 'fromtool';
function onPaste(e: ClipboardEvent) {
  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      e.preventDefault();
      const file = item.getAsFile();
      if (file) {
        const named =
          file.name && file.name !== 'image.png'
            ? file
            : new File(
                [file],
                `${prefix}-${Date.now()}.${extFromMime(file.type)}`,
                {
                  type: file.type,
                },
              );
        prepareFile(named);
        ElMessage.success('已从剪贴板获取图片');
      }
      return;
    }
  }
}

function extFromMime(mime: string) {
  if (mime.includes('jpeg')) return 'jpg';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('gif')) return 'gif';
  if (mime.includes('png')) return 'png';
  return 'png';
}

function revokePreview() {
  if (pendingPreview.value?.startsWith('blob:')) {
    URL.revokeObjectURL(pendingPreview.value);
  }
  pendingPreview.value = '';
}

function clearPending() {
  revokePreview();
  pendingFile.value = null;
  compressedInfo.value = null;
  compressing.value = false;
  errorMessage.value = '';
}

async function prepareFile(file: File) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件');
    return;
  }
  errorMessage.value = '';
  pendingFile.value = file;
  revokePreview();
  pendingPreview.value = URL.createObjectURL(file);
  compressedInfo.value = null;

  if (!compressEnabled.value || file.type === 'image/gif') {
    if (compressEnabled.value && file.type === 'image/gif') {
      ElMessage.info('GIF 将保留原图上传，避免丢失动画');
    }
    return;
  }

  compressing.value = true;
  try {
    compressedInfo.value = await compressImage(file, {
      quality: compressQuality.value,
      maxEdge: maxEdge.value,
      mime: compressFormat.value,
    });
  } catch (err) {
    console.error(err);
    ElMessage.warning('压缩失败，将上传原图');
  } finally {
    compressing.value = false;
  }
}

async function compressImage(
  file: File,
  options: { quality: number; maxEdge: number; mime: string },
): Promise<CompressedInfo> {
  const bitmap = await createImageBitmap(file);
  try {
    let { width, height } = bitmap;
    const limit = options.maxEdge > 0 ? options.maxEdge : 0;
    if (limit && Math.max(width, height) > limit) {
      const scale = limit / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 不可用');
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        b => (b ? resolve(b) : reject(new Error('压缩输出失败'))),
        options.mime,
        options.quality,
      );
    });

    // 压缩后更大则保留原图
    if (blob.size >= file.size) {
      return {
        size: file.size,
        ratio: 0,
        blob: file,
        ext: extFromMime(file.type),
      };
    }

    return {
      size: blob.size,
      ratio: Math.round((1 - blob.size / file.size) * 100),
      blob,
      ext: extFromMime(options.mime),
    };
  } finally {
    bitmap.close();
  }
}

function sanitizePath(path: string) {
  return path
    .replace(/\\/g, '/')
    .split('/')
    .map(s => s.trim())
    .filter(Boolean)
    .join('/');
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function buildFileName(original: string, ext: string) {
  const base =
    original.replace(/\.[^.]+$/, '').replace(/[^\w\u4e00-\u9fff-]+/g, '_') ||
    'image';
  const now = new Date();
  const stamp = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
  return `${base}-${stamp}.${ext}`;
}

function fileToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error('读取文件失败'));
    reader.readAsDataURL(blob);
  });
}

function sanitizeToken(raw: string) {
  return raw
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .replace(/^(Bearer|token)\s+/i, '')
    .trim();
}

function formatApiError(status: number, data: any) {
  const platform = providerLabel.value;
  const rawMsg = data?.message ?? data?.error_description ?? data?.error;
  const apiMsg = Array.isArray(rawMsg)
    ? rawMsg.map(String).join('；')
    : String(rawMsg || '').trim();
  if (status === 400) {
    return [
      `请求无效（400）：${platform} 拒绝了本次请求。`,
      apiMsg
        ? `${platform}：${apiMsg}`
        : '请检查分支名、目录路径、Token 权限，或文件是否已存在。',
    ]
      .filter(Boolean)
      .join('\n');
  }
  if (status === 401) {
    return [
      `鉴权失败（401）：${platform} Token 无效或已过期。`,
      isGitee.value
        ? '请检查私人令牌是否完整，并勾选 projects 相关权限。'
        : '请检查：① Token 是否完整；② Classic 是否勾选 repo；③ Fine-grained 是否选中目标仓库且 Contents 为 Read and write。',
      apiMsg ? `${platform}：${apiMsg}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
  if (status === 403) {
    return [
      `无权限（403）：Token 权限不足，或触发了 ${platform} 限流。`,
      apiMsg ? `${platform}：${apiMsg}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
  if (status === 404) {
    return [
      `未找到（404）：仓库不存在，或 Token 无权访问该仓库。`,
      `请确认 Owner / Repo / Branch 填写正确。`,
      apiMsg ? `${platform}：${apiMsg}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
  return apiMsg || `请求失败 (${status})`;
}

function requestHeaders(token: string): Record<string, string> {
  if (isGitee.value) {
    return { 'Content-Type': 'application/json' };
  }
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

function withAccessToken(url: string, token: string) {
  if (!isGitee.value) return url;
  const u = new URL(url);
  u.searchParams.set('access_token', token);
  return u.toString();
}

function contentsApiUrl(filePath: string) {
  const owner = encodeURIComponent(activeProfile.value.owner.trim());
  const repo = encodeURIComponent(activeProfile.value.repo.trim());
  const base = isGitee.value
    ? `https://gitee.com/api/v5/repos/${owner}/${repo}/contents`
    : `https://api.github.com/repos/${owner}/${repo}/contents`;
  const sanitized = sanitizePath(filePath);
  if (!sanitized) return base;
  return `${base}/${sanitized.split('/').map(encodeURIComponent).join('/')}`;
}

function treeApiUrl() {
  const owner = encodeURIComponent(activeProfile.value.owner.trim());
  const repo = encodeURIComponent(activeProfile.value.repo.trim());
  const branch = encodeURIComponent(activeProfile.value.branch.trim());
  return isGitee.value
    ? `https://gitee.com/api/v5/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`
    : `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`;
}

function buildPublicUrls(contentPath: string) {
  const owner = activeProfile.value.owner.trim();
  const repo = activeProfile.value.repo.trim();
  const branch = activeProfile.value.branch.trim();
  const encodedPath = sanitizePath(contentPath)
    .split('/')
    .map(encodeURIComponent)
    .join('/');
  if (isGitee.value) {
    // Gitee 防盗链较严，预览需配合 img referrerpolicy="no-referrer"
    const raw = `https://gitee.com/${owner}/${repo}/raw/${branch}/${encodedPath}`;
    return {
      cdn: raw,
      raw,
      page: `https://gitee.com/${owner}/${repo}/blob/${branch}/${encodedPath}`,
    };
  }
  return {
    cdn: `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${branch}/${encodedPath}`,
    raw: `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${encodedPath}`,
    page: `https://github.com/${owner}/${repo}/blob/${branch}/${encodedPath}`,
  };
}

function onPreviewError(e: Event) {
  const img = e.target as HTMLImageElement | null;
  if (!img || img.dataset.fallbackTried === '1') return;
  const src = img.getAttribute('src') || '';
  // Gitee 偶发 raw 失败时，尝试加时间戳绕过缓存
  if (src.includes('gitee.com') && !src.includes('_t=')) {
    img.dataset.fallbackTried = '1';
    img.src = `${src}${src.includes('?') ? '&' : '?'}_t=${Date.now()}`;
  }
}

function toRemoteItem(entry: {
  path: string;
  sha: string;
  size?: number;
  html_url?: string;
}): UploadResult {
  const contentPath = entry.path.replace(/^\/+/, '');
  const name = contentPath.split('/').pop() || contentPath;
  const urls = buildPublicUrls(contentPath);
  return {
    id: entry.sha || contentPath,
    name,
    path: contentPath,
    sha: entry.sha || '',
    size: entry.size,
    cdn: urls.cdn,
    raw: urls.raw,
    page: entry.html_url || urls.page,
  };
}

async function fetchRemoteImages(options: { silent?: boolean } = {}) {
  if (!configReady.value || loadingRemote.value) return;
  loadingRemote.value = true;
  if (!options.silent) errorMessage.value = '';

  try {
    const token = sanitizeToken(activeProfile.value.token);
    if (!token) throw new Error(`请先配置有效的 ${providerLabel.value} Token`);

    const dir = sanitizePath(activeProfile.value.path);
    const res = await fetch(withAccessToken(treeApiUrl(), token), {
      headers: requestHeaders(token),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(formatApiError(res.status, data));
    }

    const tree = Array.isArray(data?.tree) ? data.tree : [];
    const images = tree
      .filter(
        (node: any) =>
          node?.type === 'blob' &&
          typeof node.path === 'string' &&
          IMAGE_EXT_RE.test(node.path),
      )
      .filter((node: any) => {
        if (!dir) return true;
        return node.path === dir || node.path.startsWith(`${dir}/`);
      })
      .map((node: any) =>
        toRemoteItem({
          path: node.path,
          sha: node.sha,
          size: node.size,
        }),
      )
      .sort((a: UploadResult, b: UploadResult) =>
        b.name.localeCompare(a.name, 'zh'),
      );

    remoteImages.value = images;
    remoteFetched.value = true;

    if (data?.truncated) {
      ElMessage.warning('仓库文件过多，列表可能被截断');
    } else if (!options.silent) {
      ElMessage.success(`已同步 ${images.length} 张图片`);
    }
  } catch (err: any) {
    if (!options.silent) {
      errorMessage.value = err?.message || '同步失败';
      ElMessage.error(errorMessage.value.split('\n')[0] || '同步失败');
    }
  } finally {
    loadingRemote.value = false;
  }
}

async function resolveFileSha(
  token: string,
  filePath: string,
  knownSha?: string,
) {
  if (knownSha) return knownSha;
  const url = withAccessToken(
    `${contentsApiUrl(filePath)}?ref=${encodeURIComponent(activeProfile.value.branch.trim())}`,
    token,
  );
  const res = await fetch(url, { headers: requestHeaders(token) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(formatApiError(res.status, data));
  }
  if (!data?.sha || Array.isArray(data)) {
    throw new Error('无法获取文件 sha，可能路径不正确');
  }
  return String(data.sha);
}

async function uploadImage() {
  if (!pendingFile.value || !configReady.value) return;
  uploading.value = true;
  errorMessage.value = '';

  try {
    const token = sanitizeToken(activeProfile.value.token);
    if (!token) {
      throw new Error(`请先配置有效的 ${providerLabel.value} Token`);
    }

    const sourceBlob = compressedInfo.value?.blob || pendingFile.value;
    const ext =
      compressedInfo.value?.ext || extFromMime(pendingFile.value.type);
    const fileName = buildFileName(pendingFile.value.name, ext);
    const dir = sanitizePath(activeProfile.value.path);
    const contentPath = dir ? `${dir}/${fileName}` : fileName;
    const contentBase64 = await fileToBase64(sourceBlob);

    const body: Record<string, string> = {
      message: `upload image: ${fileName}`,
      content: contentBase64,
      branch: activeProfile.value.branch.trim(),
    };
    if (isGitee.value) body.access_token = token;

    // Gitee：新建用 POST；GitHub：PUT
    const method = isGitee.value ? 'POST' : 'PUT';
    const res = await fetch(
      withAccessToken(contentsApiUrl(contentPath), token),
      {
        method,
        headers: requestHeaders(token),
        body: JSON.stringify(body),
      },
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(formatApiError(res.status, data));
    }

    const urls = buildPublicUrls(contentPath);
    const result: UploadResult = {
      id: String(data?.content?.sha || Date.now()),
      name: fileName,
      path: contentPath,
      sha: String(data?.content?.sha || ''),
      size: sourceBlob.size,
      cdn: urls.cdn,
      raw: urls.raw,
      page: data?.content?.html_url || urls.page,
    };
    remoteImages.value = [
      result,
      ...remoteImages.value.filter(i => i.path !== result.path),
    ];
    remoteFetched.value = true;
    clearPending();
    ElMessage.success('上传成功');
  } catch (err: any) {
    errorMessage.value = err?.message || '上传失败';
    ElMessage.error(errorMessage.value.split('\n')[0] || '上传失败');
  } finally {
    uploading.value = false;
  }
}

async function deleteImage(item: UploadResult) {
  if (!configReady.value || deletingId.value) return;

  try {
    await ElMessageBox.confirm(
      `确认从仓库删除「${item.name}」？此操作不可撤销。`,
      '删除图片',
      {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消',
      },
    );
  } catch {
    return;
  }

  deletingId.value = item.id;
  errorMessage.value = '';

  try {
    const token = sanitizeToken(activeProfile.value.token);
    if (!token) throw new Error(`请先配置有效的 ${providerLabel.value} Token`);

    const sha = await resolveFileSha(token, item.path, item.sha);
    const body: Record<string, string> = {
      message: `delete image: ${item.name}`,
      sha,
      branch: activeProfile.value.branch.trim(),
    };
    if (isGitee.value) body.access_token = token;

    const res = await fetch(withAccessToken(contentsApiUrl(item.path), token), {
      method: 'DELETE',
      headers: requestHeaders(token),
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(formatApiError(res.status, data));
    }

    remoteImages.value = remoteImages.value.filter(h => h.path !== item.path);
    ElMessage.success('已从仓库删除');
  } catch (err: any) {
    errorMessage.value = err?.message || '删除失败';
    ElMessage.error(errorMessage.value.split('\n')[0] || '删除失败');
  } finally {
    deletingId.value = '';
  }
}

async function copyText(text: string, tip = '已复制') {
  try {
    await navigator.clipboard.writeText(text);
    ElMessage({
      message: tip,
      type: 'success',
      duration: 1200,
      showClose: false,
      grouping: true,
    });
  } catch {
    ElMessage.error('复制失败');
  }
}

function preferredEmbedUrl(item: UploadResult) {
  // GitHub 优先 jsDelivr；Gitee 用 Raw
  return isGitee.value ? item.raw : item.cdn || item.raw;
}

function toMarkdownImage(item: UploadResult) {
  const alt = item.name.replace(/\.[^.]+$/, '') || item.name;
  return `![${alt}](${preferredEmbedUrl(item)})`;
}

function copyItemLink(item: UploadResult, type: LinkKey) {
  const label =
    linkTypeOptions.value.find(opt => opt.key === type)?.label || type;
  if (type === 'markdown') {
    copyText(toMarkdownImage(item), `已复制 ${label}`);
    return;
  }
  copyText(item[type], `已复制 ${label}`);
}

function closeImageMenu() {
  imageMenu.visible = false;
  imageMenu.item = null;
}

function onGlobalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeImageMenu();
}

function openImageMenu(e: MouseEvent, item: UploadResult) {
  const menuWidth = 180;
  const menuHeight = 44 + linkTypeOptions.value.length * 36 + 48;
  const maxX = window.innerWidth - menuWidth - 8;
  const maxY = window.innerHeight - menuHeight - 8;
  imageMenu.item = item;
  imageMenu.x = Math.max(8, Math.min(e.clientX, maxX));
  imageMenu.y = Math.max(8, Math.min(e.clientY, maxY));
  imageMenu.visible = true;
}

function onMenuOpenImage() {
  const item = imageMenu.item;
  closeImageMenu();
  if (!item) return;
  openImagePreview(item);
}

function openImagePreview(item: UploadResult) {
  window.open(preferredEmbedUrl(item), '_blank', 'noopener,noreferrer');
}

function onMenuCopyLink(type: LinkKey) {
  const item = imageMenu.item;
  closeImageMenu();
  if (!item) return;
  copyItemLink(item, type);
}

function onMenuDelete() {
  const item = imageMenu.item;
  closeImageMenu();
  if (!item) return;
  deleteImage(item);
}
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
  --mac-panel: rgba(255, 255, 255, 0.035);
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

.app-window__body {
  display: flex;
  flex: 1;
  min-height: 0;
}

/* ———————————— 内容区 ———————————— */
.github-image-host {
  --gh-accent: var(--mac-accent);
  --gh-accent-soft: color-mix(in oklab, var(--mac-accent) 18%, transparent);
  --gh-accent-glow: color-mix(in oklab, var(--mac-accent) 55%, transparent);
  --gh-glass-bg: var(--mac-hover);
  --gh-glass-bg-hover: var(--mac-hover-strong);
  --gh-glass-border: var(--mac-hairline);
  --gh-glass-border-hover: color-mix(in oklab, var(--mac-accent) 40%, transparent);
  --gh-glass-inset: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --gh-glass-shadow: none;
  --gh-glass-shadow-hover: none;
  --gh-border: var(--mac-border);
  --gh-border-strong: var(--mac-border);
}

.gh-content {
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

.gh-content::-webkit-scrollbar {
  width: 9px;
}

.gh-content::-webkit-scrollbar-track {
  background: transparent;
}

.gh-content::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-text) 24%, transparent);
  background-clip: padding-box;
}

.gh-page-header {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 4px;
  padding: 0;
}

.gh-page-title {
  margin: 0;
  color: var(--mac-text);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-align: left;
}

.gh-page-subtitle {
  margin: 0;
  color: var(--mac-text-dim);
  font-size: 12px;
  text-align: left;
}

/* 主面板 */
.fm-panel {
  flex: 1;
  min-height: 320px !important;
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
}

.fm-toolbar {
  border-bottom: 1px solid var(--mac-hairline);
}

.fm-pathbar {
  border-bottom: 1px solid var(--mac-hairline);
}

.fm-path-box {
  border: 1px solid var(--mac-hairline);
  border-radius: 8px;
  background: var(--mac-editor-bg);
}

/* 次级工具栏：窄屏下自动换行，避免出现横向滚动条 */
.gh-subbar {
  overflow-x: visible !important;
  flex-wrap: wrap;
  row-gap: 6px;
}

.gh-subbar .gh-subbar__controls {
  flex-wrap: wrap;
  row-gap: 6px;
  white-space: normal;
}

.gh-subbar__controls .input {
  width: 72px;
  flex: none;
}

.gh-subbar__controls .select {
  width: auto;
  min-width: 92px;
  flex: none;
}

.gh-subbar > p {
  white-space: normal;
}

/* 玻璃态按钮 */
.gh-btn {
  display: inline-flex;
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
  cursor: pointer;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    transform 0.1s ease,
    opacity 0.15s ease;
}

.gh-btn:hover:not(:disabled) {
  color: var(--mac-text);
  background: var(--mac-hover-strong);
  border-color: var(--mac-border);
  box-shadow: none;
  transform: none;
}

.gh-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.gh-btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.gh-btn--active {
  color: #fff;
  border-color: transparent;
  background: var(--mac-accent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24);
}

.gh-btn--active:hover {
  color: #fff !important;
  background: var(--mac-accent) !important;
  filter: brightness(1.08);
}

/* DaisyUI btn 统一覆盖 */
.github-image-host :deep(.btn) {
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

.github-image-host :deep(.btn:hover:not(.btn-primary):not(:disabled)) {
  color: var(--mac-text);
  background: var(--mac-hover-strong);
  border-color: var(--mac-border);
  transform: none;
}

.github-image-host :deep(.btn:active:not(:disabled)) {
  transform: scale(0.97);
}

.github-image-host :deep(.btn:disabled) {
  opacity: 0.38;
}

.github-image-host :deep(.btn:focus-visible) {
  outline: 2px solid var(--mac-focus);
  outline-offset: 1px;
}

.github-image-host :deep(.btn-primary) {
  color: #fff;
  border-color: transparent;
  background: var(--mac-accent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24) !important;
}

.github-image-host :deep(.btn-primary:hover) {
  color: #fff;
  background: var(--mac-accent);
  filter: brightness(1.08);
  border-color: transparent;
}

.github-image-host :deep(.btn-ghost) {
  border-color: transparent;
  background: transparent;
}

.github-image-host :deep(.btn-ghost:hover:not(:disabled)) {
  background: var(--mac-hover);
}

.github-image-host :deep(.btn-ghost.border) {
  border-color: var(--mac-border);
}

.github-image-host :deep(.btn-xs) {
  height: 24px;
  min-height: 24px;
  padding: 0 8px;
  font-size: 11.5px;
  border-radius: 6px;
}

.github-image-host :deep(.btn-sm) {
  height: 28px;
  min-height: 28px;
  font-size: 12px;
}

/* 图片卡片 */
.fm-card {
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  background: var(--mac-hover);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
  transition:
    background 0.18s ease,
    border-color 0.18s ease,
    transform 0.18s ease;
}

.fm-card::before {
  display: none;
}

.fm-card:hover {
  background: var(--mac-hover-strong);
  border-color: color-mix(in oklab, var(--mac-accent) 40%, transparent);
  transform: translateY(-2px);
  box-shadow: none;
}

.fm-card:active {
  transform: scale(0.98);
  transition-duration: 0.1s;
}

/* 输入控件 */
.github-image-host :deep(.input),
.github-image-host :deep(.select) {
  border: 1px solid var(--mac-hairline);
  border-radius: 7px;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
  font-family: inherit;
  font-size: 12px;
  box-shadow: none;
  outline: none;
}

.github-image-host :deep(.input:focus),
.github-image-host :deep(.select:focus) {
  border-color: color-mix(in oklab, var(--mac-accent) 70%, transparent);
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.github-image-host :deep(.input::placeholder) {
  color: var(--mac-text-dim);
  opacity: 1;
}

.github-image-host :deep(.select option) {
  background: #1e1e26;
  color: #fff;
}

:global(html[data-theme='light'] .mac-home .select option) {
  background: #fff;
  color: #1d1d1f;
}

.github-image-host :deep(.toggle) {
  accent-color: var(--mac-accent);
}

.github-image-host :deep(.range) {
  accent-color: var(--mac-accent);
}

.github-image-host :deep(.text-error) {
  color: var(--mac-danger) !important;
}

.github-image-host :deep(.text-success) {
  color: #30d158 !important;
}

/* 视图切换分段控件 */
.gh-content :deep(.join) {
  overflow: hidden;
  border: 1px solid var(--mac-hairline);
  border-radius: 8px;
  background: var(--mac-hover);
}

.gh-content :deep(.join .btn.join-item) {
  border: 0;
  border-radius: 0;
  background: transparent;
}

.gh-content :deep(.join .btn.join-item.btn-primary) {
  background: var(--mac-accent);
  color: #fff;
}

/* 列表吸顶条 */
.gh-content :deep(.sticky) {
  background: color-mix(in oklab, var(--mac-window) 92%, transparent) !important;
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
}

/* 内容滚动区细滚动条 */
.fm-panel :deep(.overflow-y-auto) {
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--mac-text) 24%, transparent) transparent;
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

  .gh-content {
    padding: 12px 12px 14px;
    gap: 10px;
  }

  .gh-page-title {
    font-size: 16px;
  }

  .fm-panel {
    min-height: 260px !important;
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
  .gh-btn,
  .fm-card {
    transition: none !important;
  }
}
</style>

<style>
.image-ctx-menu {
  border: 1px solid rgba(255, 255, 255, 0.16) !important;
  border-radius: 10px;
  background: rgba(30, 30, 38, 0.94) !important;
  color: #fff !important;
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  backdrop-filter: blur(20px) saturate(160%);
  box-shadow: 0 16px 40px -14px rgba(0, 0, 0, 0.55);
}

.image-ctx-menu button {
  color: inherit !important;
}

.image-ctx-menu button:hover {
  background: rgba(255, 255, 255, 0.08) !important;
}

.image-ctx-menu button.text-error {
  color: #ff6961 !important;
}

.image-ctx-menu .bg-base-content\/8 {
  background: rgba(255, 255, 255, 0.1) !important;
}

html[data-theme='light'] .image-ctx-menu {
  border-color: rgba(0, 0, 0, 0.1) !important;
  background: rgba(250, 250, 252, 0.97) !important;
  color: #1d1d1f !important;
}

html[data-theme='light'] .image-ctx-menu button:hover {
  background: rgba(0, 0, 0, 0.055) !important;
}

html[data-theme='light'] .image-ctx-menu button.text-error {
  color: #d70015 !important;
}

html[data-theme='light'] .image-ctx-menu .bg-base-content\/8 {
  background: rgba(0, 0, 0, 0.08) !important;
}

/* el-dialog 挂到 body，需非 scoped */
.github-host-config-dialog.el-dialog {
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 14px;
  background: rgba(30, 30, 38, 0.94);
  color: #fff;
  -webkit-backdrop-filter: blur(30px) saturate(160%);
  backdrop-filter: blur(30px) saturate(160%);
  box-shadow: 0 30px 70px -24px rgba(0, 0, 0, 0.6);
}

html[data-theme='light'] .github-host-config-dialog.el-dialog {
  border-color: rgba(0, 0, 0, 0.1);
  background: rgba(250, 250, 252, 0.97);
  color: #1d1d1f;
}

.github-host-config-dialog .el-dialog__title {
  color: inherit;
  font-size: 15px;
  font-weight: 600;
}

.github-host-config-dialog .el-dialog__header {
  border-bottom: none;
  margin-right: 0;
  padding-bottom: 0.5rem;
}

.github-host-config-dialog .el-dialog__footer {
  border-top: none;
  padding-top: 0.5rem;
}

.github-host-config-dialog .el-dialog__headerbtn .el-dialog__close {
  color: inherit;
  opacity: 0.6;
}

.github-host-config-dialog .input,
.github-host-config-dialog .select {
  border: 1px solid rgba(255, 255, 255, 0.16) !important;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.26) !important;
  color: inherit !important;
  box-shadow: none !important;
}

html[data-theme='light'] .github-host-config-dialog .input,
html[data-theme='light'] .github-host-config-dialog .select {
  border-color: rgba(0, 0, 0, 0.1) !important;
  background: rgba(0, 0, 0, 0.035) !important;
}

.github-host-config-dialog .input:focus,
.github-host-config-dialog .select:focus {
  border-color: #0a84ff !important;
  outline: none;
  box-shadow: 0 0 0 3px rgba(10, 132, 255, 0.22) !important;
}
</style>
