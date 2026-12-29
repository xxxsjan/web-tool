<template>
  <div class="mac-home">
    <div class="wallpaper" aria-hidden="true" />

    <!-- 顶部菜单栏 -->
    <header class="menubar">
      <div class="menubar__left">
        <NuxtLink to="/home" class="menubar__brand" aria-label="tools 主页">
          <img src="/favicon.svg" alt="" width="16" height="16" />
        </NuxtLink>
        <span class="menubar__app">文本转语音</span>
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
        aria-label="文本转语音窗口"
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
              title="清空文本"
              aria-label="清空文本"
              @click="text = ''"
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
            <span class="app-window__icon" :style="iconStyle('/text-to-speech')">
              <span class="app-window__glyph" v-html="iconSvg('/text-to-speech')" aria-hidden="true" />
            </span>
            <span>文本转语音</span>
          </div>

          <div class="app-window__meta" data-no-drag>
            <span>Edge · 百炼 Sambert · Breeze Blue · Fish Audio</span>
          </div>
        </div>

        <!-- 窗口主体 -->
        <div class="app-window__body">
          <div class="tts-content">
    <header class="tts-head">
      <h1 class="tts-title">
        文本转语音
      </h1>
      <p class="tts-subtitle">
        Edge · 百炼 Sambert · Breeze Blue · Fish Audio
      </p>
    </header>



    <section class="overflow-hidden rounded-2xl tool-panel">
      <div class="space-y-4 p-4 sm:p-5">
        <!-- 全局提示（错误统一用底部悬浮气泡展示） -->
        <div
          v-if="statusTip"
          class="rounded-xl border border-app bg-base-200/40 px-3 py-2 text-xs text-base-content/60"
        >
          {{ statusTip }}
        </div>

        <!-- 左：合成内容 / 右：参数与导出 -->
        <div
          class="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-6"
        >
          <div class="space-y-5">
            <!-- 引擎 -->
            <div class="rounded-xl border border-app bg-base-200/30 p-3.5">
              <div class="mb-2.5 flex items-center justify-between gap-2">
                <p class="text-sm font-medium text-base-content/70">合成引擎</p>
                <div class="flex shrink-0 items-center gap-1.5">
                  <a
                    v-if="currentProviderGetKeyUrl"
                    :href="currentProviderGetKeyUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="tts-chip h-7 px-3 text-xs tts-chip--ghost no-underline"
                    title="前往官网获取 API Key"
                  >
                    获取 Key
                  </a>
                  <button
                    type="button"
                    class="tts-chip h-7 px-3 text-xs"
                    :class="
                      currentProviderNeedsKey && !currentProviderHasKey
                        ? 'tts-chip--ghost text-warning'
                        : 'tts-chip--ghost'
                    "
                    :disabled="busy"
                    title="配置各平台 API Key"
                    @click="openKeyDialog"
                  >
                    API Key
                    <span class="ml-1 font-mono text-[10px] opacity-70">
                      {{ configuredKeyCount }}/{{ keyPlatforms.length }}
                    </span>
                  </button>
                </div>
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="item in providerOptions"
                  :key="item.value"
                  type="button"
                  class="tts-chip h-8 px-4"
                  :class="
                    provider === item.value
                      ? 'tts-chip--active'
                      : 'tts-chip--ghost'
                  "
                  :disabled="busy"
                  @click="switchProvider(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
              <button
                v-if="currentProviderNeedsKey && !currentProviderHasKey"
                type="button"
                class="mt-2.5 text-left text-[11px] text-warning underline-offset-2 hover:underline"
                :disabled="busy"
                @click="openKeyDialog"
              >
                当前引擎需要 API Key，点击此处配置
              </button>
              <div
                v-if="provider === 'fishaudio' || provider === 'breezeblue'"
                class="mt-2.5 flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  class="tts-chip h-7 px-3 text-xs tts-chip--ghost"
                  :disabled="busy || connectivityBusy"
                  :title="
                    provider === 'breezeblue'
                      ? '检测本机到 Breeze Blue API 的 DNS / TCP / HTTPS'
                      : '检测本机到 Fish Audio API 的 DNS / TCP / HTTPS'
                  "
                  @click="checkCurrentConnectivity"
                >
                  <span
                    v-if="connectivityBusy"
                    class="tts-spinner tts-spinner--xs mr-1"
                    aria-hidden="true"
                  ></span>
                  {{ connectivityBusy ? '检测中…' : '检测连通性' }}
                </button>
                <span
                  v-if="connectivityTip"
                  class="text-[11px] leading-snug"
                  :class="
                    connectivityOk === true
                      ? 'text-success'
                      : connectivityOk === false
                        ? 'text-warning'
                        : 'text-base-content/45'
                  "
                >
                  {{ connectivityTip }}
                </span>
              </div>
            </div>

            <!-- 文本 -->
            <div>
              <div class="mb-2 flex items-center justify-between gap-2">
                <label
                  for="tts-text"
                  class="text-sm font-medium text-base-content/70"
                >
                  朗读文本
                </label>
                <div class="flex items-center gap-2">
                  <span class="font-mono text-[11px] text-base-content/40">
                    {{ text.length }} 字
                  </span>
                  <button
                    type="button"
                    class="tts-chip h-7 px-3 text-xs tts-chip--ghost"
                    :disabled="busy"
                    title="查看本地草稿"
                    @click="openDraftDialog"
                  >
                    本地草稿
                    <span
                      v-if="drafts.length"
                      class="ml-1 font-mono text-[10px] opacity-70"
                    >
                      {{ drafts.length }}
                    </span>
                  </button>
                  <button
                    type="button"
                    class="tts-chip h-7 px-3 text-xs"
                    :class="
                      canAddDraft ? 'tts-chip--ghost' : 'tts-chip--ghost opacity-55'
                    "
                    :disabled="!canAddDraft"
                    title="将当前文本存为草稿并清空输入框"
                    @click="addDraft"
                  >
                    添加草稿
                  </button>
                </div>
              </div>
              <textarea
                id="tts-text"
                v-model="text"
                rows="9"
                class="tts-textarea w-full resize-y text-sm leading-relaxed"
                placeholder="在此输入要朗读的文本…"
                :disabled="busy"
              ></textarea>
            </div>
          </div>

          <div class="space-y-4">
            <!-- 音色入口 -->
            <div>
              <div class="mb-2 flex items-center justify-between gap-2">
                <span class="text-sm font-medium text-base-content/70">音色</span>
                <span class="text-[11px] text-base-content/40">
                  共 {{ voices.length }} 个
                </span>
              </div>
              <button
                type="button"
                class="flex w-full items-center gap-3 rounded-xl border border-app-strong bg-base-200/30 px-3.5 py-3 text-left transition hover:border-primary/45 hover:bg-base-200/60 disabled:cursor-not-allowed disabled:opacity-60"
                :disabled="busy"
                @click="openVoiceDialog"
              >
                <span class="tts-voice-avatar">
                  <svg
                    class="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M9 9a3 3 0 116 0 3 3 0 01-6 0z"
                    />
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M5 20a7 7 0 0114 0"
                    />
                  </svg>
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-medium text-base-content">
                    {{ selectedVoiceLabel }}
                  </span>
                  <span class="block text-[11px] text-base-content/45">
                    {{ providerEngineLabel }}
                  </span>
                </span>
                <span class="shrink-0 text-xs font-medium text-primary">更换</span>
              </button>
            </div>

            <!-- 播放参数 -->
            <div class="rounded-xl border border-app bg-base-200/30 p-3.5">
              <p class="mb-3 text-sm font-medium text-base-content/70">播放参数</p>
              <div class="space-y-4">
                <div class="min-w-0">
                  <div class="mb-2 flex items-center justify-between gap-2">
                    <label for="tts-rate" class="text-xs text-base-content/60">
                      语速
                    </label>
                    <span class="font-mono text-xs text-base-content">
                      {{ rate.toFixed(1) }}x
                    </span>
                  </div>
                  <div class="flex min-w-0 items-center gap-2">
                    <span class="w-8 shrink-0 text-right font-mono text-[11px] text-base-content/45">
                      0.5x
                    </span>
                    <input
                      id="tts-rate"
                      v-model.number="rate"
                      type="range"
                      min="0.5"
                      max="2"
                      step="0.1"
                      class="tts-range min-w-0 flex-1"
                      :disabled="busy"
                      :style="{
                        background: `linear-gradient(to right, var(--color-primary) ${((rate - 0.5) / 1.5) * 100}%, color-mix(in oklab, var(--color-base-content) 14%, transparent) ${((rate - 0.5) / 1.5) * 100}%)`,
                      }"
                    />
                    <span class="w-8 shrink-0 font-mono text-[11px] text-base-content/45">
                      2.0x
                    </span>
                  </div>
                </div>

                <div class="min-w-0">
                  <div class="mb-2 flex items-center justify-between gap-2">
                    <label for="tts-volume" class="text-xs text-base-content/60">
                      音量
                    </label>
                    <span class="font-mono text-xs text-base-content">
                      {{ volume }}%
                      <span v-if="volume > 100" class="ml-1 text-[11px] text-warning">
                        增强
                      </span>
                    </span>
                  </div>
                  <div class="flex min-w-0 items-center gap-2">
                    <span class="w-8 shrink-0 text-right font-mono text-[11px] text-base-content/45">
                      0%
                    </span>
                    <input
                      id="tts-volume"
                      v-model.number="volume"
                      type="range"
                      min="0"
                      max="200"
                      step="1"
                      class="tts-range min-w-0 flex-1"
                      :style="{
                        background: `linear-gradient(to right, var(--color-primary) ${(volume / 200) * 100}%, color-mix(in oklab, var(--color-base-content) 14%, transparent) ${(volume / 200) * 100}%)`,
                      }"
                    />
                    <span class="w-9 shrink-0 font-mono text-[11px] text-base-content/45">
                      200%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 朗读按钮 + 波形 -->
            <button
              type="button"
              class="wave-panel relative w-full overflow-hidden rounded-xl border border-app bg-base-200/40 px-3 py-2 text-left transition hover:border-primary/40 hover:bg-base-200/70 disabled:cursor-not-allowed disabled:opacity-60"
              :class="{
                'wave-panel--active': playing && !paused,
                'wave-panel--paused': paused,
                'wave-panel--busy': busy && busyMode === 'speak',
              }"
              :disabled="
                (!canSpeak && !playing && !paused) ||
                (busy && busyMode !== 'speak')
              "
              :aria-label="speakerAriaLabel"
              :title="speakerAriaLabel"
              @click="toggleSpeak"
            >
              <canvas
                ref="waveCanvas"
                class="wave-canvas block h-12 w-full"
                aria-hidden="true"
              ></canvas>
              <p
                v-if="!playing && !paused && !(busy && busyMode === 'speak')"
                class="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-base-content/40"
              >
                点击开始朗读
              </p>
              <p
                v-else-if="busy && busyMode === 'speak'"
                class="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-[11px] text-base-content/50"
              >
                <span class="tts-spinner tts-spinner--xs" aria-hidden="true"></span>
                合成中…
              </p>
              <p
                v-else-if="paused"
                class="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-base-content/50"
              >
                已暂停，点击继续播放
              </p>
            </button>

            <button
              v-if="paused"
              type="button"
              class="w-full rounded-lg border border-app-strong px-3 py-2 text-sm text-base-content/70 transition hover:bg-base-200/60 disabled:cursor-not-allowed disabled:opacity-55"
              :disabled="!canSpeak"
              @click="speakText(text)"
            >
              用当前文本重新合成
            </button>

            <audio
              ref="audioEl"
              class="hidden"
              @play="onAudioPlay"
              @pause="onAudioPause"
              @ended="onAudioEnded"
            ></audio>

            <!-- 导出 -->
            <div class="rounded-xl border border-app bg-base-200/30 p-3.5">
              <div class="mb-2 flex items-center justify-between gap-2">
                <p class="text-sm font-medium text-base-content/70">导出</p>
                <span class="text-[11px] text-base-content/40">
                  {{ exportFormatLabel }}
                </span>
              </div>
              <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div
                  class="inline-flex min-w-0 rounded-full border border-app-strong bg-base-100 p-1"
                  role="group"
                  aria-label="导出格式"
                >
                  <button
                    v-for="item in exportFormatOptions"
                    :key="item.value"
                    type="button"
                    class="tts-chip h-8 px-4"
                    :class="
                      exportFormat === item.value
                        ? 'tts-chip--active'
                        : 'tts-chip--ghost'
                    "
                    :disabled="busy"
                    @click="exportFormat = item.value"
                  >
                    {{ item.label }}
                  </button>
                </div>

                <button
                  type="button"
                  class="tts-btn-success inline-flex items-center justify-center gap-2 sm:ml-auto sm:min-w-[8.5rem]"
                  :disabled="!canDownload"
                  @click="download"
                >
                  <span
                    v-if="busy && busyMode === 'download'"
                    class="tts-spinner tts-spinner--sm"
                    aria-hidden="true"
                  ></span>
                  <svg
                    v-else
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
                    />
                  </svg>
                  {{
                    busy && busyMode === 'download'
                      ? '准备中…'
                      : `下载 ${exportFormatLabel}`
                  }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <p class="mt-5 text-center text-[11px] text-base-content/40 sm:text-xs">
      {{ footerTip }}
    </p>

    <!-- 第三方链接 -->
    <div class="mt-6 rounded-xl border border-app bg-base-200/30 p-4 sm:p-5">
      <p class="mb-3 text-sm font-medium text-base-content/70">第三方tts快速跳转</p>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <a
          v-for="item in thirdPartyLinks"
          :key="item.href"
          :href="item.href"
          target="_blank"
          rel="noopener noreferrer"
          class="block rounded-lg border border-app-strong bg-base-200/20 px-3 py-2.5 text-sm text-left transition hover:bg-base-200/40"
        >
          {{ item.label }}
        </a>
      </div>
    </div>

    <!-- API Key 配置弹窗 -->
    <dialog
      ref="keyDialogRef"
      class="modal"
      aria-labelledby="tts-key-dialog-title"
      @click.self="closeKeyDialog"
      @close="onKeyDialogClosed"
    >
      <div class="modal-box tts-key-modal">
        <div class="tts-dialog-head">
          <div class="min-w-0">
            <h3 id="tts-key-dialog-title" class="text-lg font-bold text-base-content">
              API Key 配置
            </h3>
            <p class="mt-0.5 text-xs text-base-content/50">
              已配置 {{ configuredKeyCount }} / {{ keyPlatforms.length }} 个平台 · 仅保存在本机浏览器
            </p>
          </div>
          <button
            type="button"
            class="tts-icon-btn"
            aria-label="关闭 API Key 配置"
            @click="closeKeyDialog"
          >
            ✕
          </button>
        </div>

        <div class="tts-dialog-body">
          <ul class="tts-key-list">
            <li
              v-for="item in keyPlatforms"
              :key="item.id"
              class="tts-key-card"
              :class="{ 'tts-key-card--active': item.id === activeKeyPlatformId }"
            >
              <div class="tts-key-card__head">
                <div class="min-w-0">
                  <p class="text-sm font-medium text-base-content">
                    {{ item.label }}
                    <span
                      v-if="item.id === activeKeyPlatformId"
                      class="ml-1.5 text-[10px] font-normal text-primary"
                    >
                      当前引擎
                    </span>
                  </p>
                  <p class="mt-0.5 text-[11px] text-base-content/45">
                    {{ item.hint }}
                  </p>
                </div>
                <div class="flex shrink-0 items-center gap-1.5">
                  <button
                    v-if="item.id === 'fishaudio' || item.id === 'breezeblue'"
                    type="button"
                    class="tts-chip h-7 px-2.5 text-[11px] tts-chip--ghost"
                    :disabled="busy || connectivityBusyFor(item.id)"
                    :title="
                      item.id === 'breezeblue'
                        ? '检测本机到 Breeze Blue API 的连通性'
                        : '检测本机到 Fish Audio API 的连通性'
                    "
                    @click="checkConnectivityFor(item.id)"
                  >
                    {{
                      connectivityBusyFor(item.id) ? '检测中…' : '检测连通性'
                    }}
                  </button>
                  <a
                    :href="item.getKeyUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="tts-chip h-7 px-2.5 text-[11px] tts-chip--ghost no-underline"
                    :title="`前往 ${item.label} 官网获取 Key`"
                  >
                    获取 Key
                  </a>
                  <span
                    class="tts-key-card__status"
                    :class="
                      hasPlatformKey(item.id)
                        ? 'tts-key-card__status--ok'
                        : 'tts-key-card__status--empty'
                    "
                  >
                    {{ hasPlatformKey(item.id) ? '已配置' : '未配置' }}
                  </span>
                </div>
              </div>
              <label :for="item.inputId" class="sr-only">
                {{ item.label }} API Key
              </label>
              <div class="tts-key-card__row">
                <input
                  :id="item.inputId"
                  :value="getPlatformKey(item.id)"
                  :type="keyVisibility[item.id] ? 'text' : 'password'"
                  class="tts-input min-w-0 flex-1 text-sm"
                  :placeholder="item.placeholder"
                  autocomplete="off"
                  spellcheck="false"
                  :disabled="busy"
                  @input="onPlatformKeyInput(item.id, $event)"
                />
                <button
                  type="button"
                  class="tts-chip h-9 px-3 text-xs tts-chip--ghost"
                  :disabled="busy"
                  :title="keyVisibility[item.id] ? '隐藏密钥' : '显示密钥'"
                  @click="toggleKeyVisibility(item.id)"
                >
                  {{ keyVisibility[item.id] ? '隐藏' : '显示' }}
                </button>
                <button
                  type="button"
                  class="tts-chip h-9 px-3 text-xs tts-chip--ghost"
                  :disabled="busy || !hasPlatformKey(item.id)"
                  title="清空该平台密钥"
                  @click="clearPlatformKey(item.id)"
                >
                  清空
                </button>
              </div>
            </li>
          </ul>
          <p class="mt-3 text-[11px] leading-relaxed text-base-content/40">
            密钥合成时经本站服务端转发，不会上传到其它第三方；换设备需重新填写。
          </p>
          <div class="mt-4 flex justify-end">
            <button
              type="button"
              class="tts-chip h-9 px-5 tts-chip--active"
              @click="closeKeyDialog"
            >
              完成
            </button>
          </div>
        </div>
      </div>

      <form method="dialog" class="modal-backdrop">
        <button type="submit">关闭</button>
      </form>
    </dialog>

    <!-- 本地草稿弹窗 -->
    <dialog
      ref="draftDialogRef"
      class="modal"
      aria-labelledby="tts-draft-dialog-title"
      @click.self="closeDraftDialog"
    >
      <div class="modal-box tts-draft-modal">
        <div class="tts-dialog-head">
          <div class="min-w-0">
            <h3 id="tts-draft-dialog-title" class="text-lg font-bold text-base-content">
              本地草稿
            </h3>
            <p class="mt-0.5 text-xs text-base-content/50">
              {{ drafts.length }} 条 · 点击条目应用到输入框
            </p>
          </div>
          <div class="flex shrink-0 items-center gap-1.5">
            <button
              v-if="drafts.length"
              type="button"
              class="rounded-lg px-2.5 py-1 text-[11px] text-base-content/45 transition hover:bg-error/10 hover:text-error"
              @click="clearDrafts"
            >
              清空全部
            </button>
            <button
              type="button"
              class="tts-icon-btn"
              aria-label="关闭草稿列表"
              @click="closeDraftDialog"
            >
              ✕
            </button>
          </div>
        </div>

        <div class="tts-dialog-body">
          <ul v-if="drafts.length" class="tts-draft-list">
            <li
              v-for="draft in drafts"
              :key="draft.id"
              class="tts-draft-item"
            >
              <button
                type="button"
                class="tts-draft-item__body"
                :title="'应用草稿：' + draftPreview(draft.text)"
                :disabled="busy"
                @click="applyDraft(draft)"
              >
                <span class="tts-draft-item__text">
                  {{ draftPreview(draft.text, 120) }}
                </span>
                <span class="tts-draft-item__meta">
                  {{ draft.text.length }} 字 · {{ formatDraftTime(draft.createdAt) }}
                </span>
              </button>
              <button
                type="button"
                class="tts-draft-item__remove"
                aria-label="删除草稿"
                title="删除草稿"
                @click="removeDraft(draft.id)"
              >
                ✕
              </button>
            </li>
          </ul>
          <p
            v-else
            class="py-12 text-center text-sm text-base-content/50"
          >
            暂无草稿，可先在输入框写好文本后点「添加草稿」
          </p>
        </div>
      </div>

      <form method="dialog" class="modal-backdrop">
        <button type="submit">关闭</button>
      </form>
    </dialog>

    <!-- 音色选择弹窗 -->
    <dialog
      ref="voiceDialogRef"
      class="modal"
      aria-labelledby="tts-voice-dialog-title"
      @click.self="closeVoiceDialog"
    >
      <div class="modal-box tts-voice-modal">
        <div class="tts-dialog-head">
          <div class="min-w-0">
            <h3 id="tts-voice-dialog-title" class="text-lg font-bold text-base-content">
              选择音色
            </h3>
            <p class="mt-0.5 text-xs text-base-content/50">
              {{ filteredVoices.length }} / {{ voices.length }} 个音色 · 点击卡片选中，点 ▶ 试听
            </p>
          </div>
          <button
            type="button"
            class="tts-icon-btn"
            aria-label="关闭音色选择"
            @click="closeVoiceDialog"
          >
            ✕
          </button>
        </div>

        <div class="tts-dialog-filters">
          <div class="tts-dialog-search">
            <svg
              class="tts-dialog-search__icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z"
              />
            </svg>
            <input
              v-model.trim="voiceQuery"
              type="search"
              class="tts-input tts-dialog-search__input"
              placeholder="搜索音色…"
              autocomplete="off"
              spellcheck="false"
            />
          </div>
        </div>

        <div class="tts-dialog-body">
          <template v-if="filteredVoices.length">
            <section
              v-for="group in voiceGroups"
              :key="group.locale"
              class="tts-voice-group"
            >
              <h4 class="tts-voice-group__title">
                <span class="tts-voice-group__name">{{ group.label }}</span>
                <span class="tts-voice-group__count">{{ group.total }}</span>
              </h4>

              <ul class="tts-voice-list">
                <li
                  v-for="genderGroup in group.genders"
                  :key="genderGroup.gender"
                  class="tts-voice-row"
                  :class="{
                    'tts-voice-row--on': selectedVoice === genderGroup.voices[0]?.ShortName,
                  }"
                >
                  <span class="tts-voice-row__gender">{{ genderGroup.label }}</span>

                  <div class="tts-voice-row__items">
                    <div
                      v-for="v in genderGroup.voices"
                      :key="v.ShortName"
                      class="tts-voice-item"
                      :class="{
                        'tts-voice-item--on': selectedVoice === v.ShortName,
                      }"
                    >
                      <button
                        type="button"
                        class="tts-voice-item__name"
                        :title="voiceTitle(v)"
                        :disabled="busy"
                        @click="pickVoice(v)"
                      >
                        {{ voiceShortName(v) }}
                      </button>
                      <span class="tts-voice-item__meta">{{ voiceMeta(v) }}</span>
                      <button
                        type="button"
                        class="tts-voice-item__play"
                        :class="{
                          'tts-voice-item__play--on': previewingVoice === v.ShortName,
                        }"
                        :disabled="busy || previewBusy"
                        :title="
                          previewingVoice === v.ShortName
                            ? '停止试听'
                            : '试听 ' + voiceTitle(v)
                        "
                        :aria-label="
                          previewingVoice === v.ShortName
                            ? '停止试听'
                            : '试听 ' + voiceTitle(v)
                        "
                        @click.stop="previewVoice(v)"
                      >
                        <svg
                          v-if="previewingVoice !== v.ShortName"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M8 5.14v13.72a1 1 0 001.54.84l10.1-6.86a1 1 0 000-1.68L9.54 4.3A1 1 0 008 5.14z" />
                        </svg>
                        <span
                          v-else
                          class="tts-spinner tts-spinner--xs"
                          aria-hidden="true"
                        ></span>
                      </button>
                    </div>
                  </div>
                </li>
              </ul>
            </section>
          </template>
          <p
            v-else
            class="py-12 text-center text-sm text-base-content/50"
          >
            没有匹配的中文音色，试试更换搜索关键词
          </p>
        </div>
      </div>

      <form method="dialog" class="modal-backdrop">
        <button type="submit">关闭</button>
      </form>
    </dialog>
    <!-- 错误气泡提示：popover 进入 top layer，可浮在音色弹窗之上 -->
    <transition name="tts-toast">
      <div
        v-if="errorMessage"
        ref="errorToastRef"
        popover="manual"
        class="tts-toast"
        role="alert"
        aria-live="assertive"
      >
        <svg
          class="tts-toast__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
          />
        </svg>
        <span class="tts-toast__text">{{ errorMessage }}</span>
        <button
          type="button"
          class="tts-toast__close"
          aria-label="关闭提示"
          @click="errorMessage = ''"
        >
          ✕
        </button>
      </div>
    </transition>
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
import { useDockTools } from '~/composables/useDockTools';
import { useThemeStore } from '~/stores/theme';
import { getTabletToolIcon } from '~/utils/tabletToolIcons';

definePageMeta({
  tool: true,
  title: '文本转语音',
  icon: 'megaphone-loud',
  group: '媒体类',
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

import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import {
  EDGE_EXPORT_FORMATS,
  friendlyVoiceLabel,
  getEdgeExportFormat,
  getFallbackZhVoices,
  shortVoiceName,
  sortEdgeVoices,
  type EdgeExportFormat,
  type EdgeVoice,
} from '~/utils/edge-tts';
import {
  SAMBERT_DEFAULT_VOICE,
  SAMBERT_EXPORT_FORMATS,
  SAMBERT_VOICES,
  friendlySambertVoiceLabel,
  getSambertExportFormat,
  shortSambertVoiceName,
  sortSambertVoices,
  type SambertExportFormat,
  type SambertVoice,
} from '~/utils/sambert-tts';
import {
  BREEZEBLUE_DEFAULT_VOICE,
  BREEZEBLUE_EXPORT_FORMATS,
  BREEZEBLUE_VOICES,
  friendlyBreezeBlueVoiceLabel,
  getBreezeBlueExportFormat,
  shortBreezeBlueVoiceName,
  sortBreezeBlueVoices,
  type BreezeBlueExportFormat,
  type BreezeBlueVoice,
} from '~/utils/breezeblue-tts';
import {
  FISH_AUDIO_DEFAULT_VOICE,
  FISH_AUDIO_EXPORT_FORMATS,
  FISH_AUDIO_VOICES,
  friendlyFishAudioVoiceLabel,
  getFishAudioExportFormat,
  isFishAudioVoiceId,
  shortFishAudioVoiceName,
  sortFishAudioVoices,
  type FishAudioExportFormat,
  type FishAudioVoice,
} from '~/utils/fish-audio-tts';

type TtsProvider = 'edge' | 'sambert' | 'breezeblue' | 'fishaudio';
type TtsVoice = EdgeVoice | SambertVoice | BreezeBlueVoice | FishAudioVoice;
type TtsExportFormat =
  | EdgeExportFormat
  | SambertExportFormat
  | BreezeBlueExportFormat
  | FishAudioExportFormat;

type TextDraft = {
  id: string;
  text: string;
  createdAt: number;
};

const STORAGE_KEY = 'web-tool-text-to-speech';
const PROVIDER_VALUES = ['edge', 'sambert', 'breezeblue', 'fishaudio'] as const;
const MAX_DRAFTS = 30;

const providerOptions: { value: TtsProvider; label: string }[] = [
  { value: 'edge', label: 'Edge' },
  { value: 'sambert', label: '百炼 Sambert' },
  { value: 'breezeblue', label: 'Breeze Blue' },
  { value: 'fishaudio', label: 'Fish Audio' },
];

/** 仅保留中文音色（含普通话 / 方言 / 台港） */
const onlyZhVoices = <T extends TtsVoice>(list: T[]): T[] =>
  list.filter(
    (v): v is T =>
      !!v && !!v.ShortName && !!v.Locale && v.Locale.toLowerCase().startsWith('zh'),
  );

/** 页底第三方跳转 */
const thirdPartyLinks: { href: string; label: string }[] = [
  { href: 'https://acgn.ttson.cn/', label: 'ACGN TTS 在线语音合成' },
  { href: 'https://tts.wangwangit.com', label: 'TTS 在线语音合成' },
  { href: 'https://breezeblue.ai', label: 'Breeze Blue 官网' },
  { href: 'https://fish.audio', label: 'Fish Audio 官网' },
];

const EDGE_DEFAULT_VOICE = 'zh-CN-XiaoxiaoNeural';
const EDGE_DEFAULT_TEXT =
  '本网页直接调用 Microsoft Edge 在线神经语音合成，默认音色为晓晓，支持调节语速并下载音频。';
const SAMBERT_DEFAULT_TEXT =
  '本网页调用阿里云百炼 Sambert 语音合成，默认音色为知佳，支持调节语速并下载音频。';
const BREEZEBLUE_DEFAULT_TEXT =
  '本网页调用 Breeze Blue 语音合成，默认音色为大肥鱼（机灵版），支持调节语速并下载音频。';
const FISH_AUDIO_DEFAULT_TEXT =
  '本网页调用 Fish Audio 语音合成，默认音色为曼波，使用免费模型 s3-pro-free，支持下载音频。';

const provider = ref<TtsProvider>('edge');
const text = ref(EDGE_DEFAULT_TEXT);
const drafts = ref<TextDraft[]>([]);
const rate = ref(1.5);
const volume = ref(100);
const exportFormat = ref<TtsExportFormat>('wav');
const voices = ref<TtsVoice[]>(getFallbackZhVoices());
const selectedVoice = ref(EDGE_DEFAULT_VOICE);
const voiceDialogRef = ref<HTMLDialogElement | null>(null);
const draftDialogRef = ref<HTMLDialogElement | null>(null);
const keyDialogRef = ref<HTMLDialogElement | null>(null);
const busy = ref(false);
const previewingVoice = ref<string | null>(null);
const previewBusy = ref(false);
/** 当前试听播放的 Audio 元素，用于切换时打断上一段 */
const previewAudioEl = ref<HTMLAudioElement | null>(null);
/** 弹窗内关键词搜索 */
const voiceQuery = ref('');

const PREVIEW_TEXT =
  '你好，这是音色试听。听听这个声音是否清晰自然，是否符合你的预期。';
const busyMode = ref<'speak' | 'download' | ''>('');
const playing = ref(false);
const paused = ref(false);
const statusTip = ref('');
const errorMessage = ref('');
const errorToastRef = ref<HTMLElement | null>(null);

// 报错气泡用 popover 进入 top layer，避免被音色选择弹窗（modal dialog）遮挡
watch(errorMessage, async msg => {
  if (!msg) return;
  await nextTick();
  const el = errorToastRef.value;
  if (!el) return;
  try {
    if (!el.matches(':popover-open')) el.showPopover();
  } catch {
    /* 不支持 popover 时退化为普通 fixed 定位 */
  }
});
const dashscopeApiKey = ref('');
const breezeApiKey = ref('');
const fishApiKey = ref('');
const fishConnectivityBusy = ref(false);
const fishConnectivityOk = ref<boolean | null>(null);
const fishConnectivityTip = ref('');
const breezeConnectivityBusy = ref(false);
const breezeConnectivityOk = ref<boolean | null>(null);
const breezeConnectivityTip = ref('');

const connectivityBusy = computed(() =>
  provider.value === 'breezeblue'
    ? breezeConnectivityBusy.value
    : fishConnectivityBusy.value,
);
const connectivityOk = computed(() =>
  provider.value === 'breezeblue'
    ? breezeConnectivityOk.value
    : fishConnectivityOk.value,
);
const connectivityTip = computed(() =>
  provider.value === 'breezeblue'
    ? breezeConnectivityTip.value
    : fishConnectivityTip.value,
);

const connectivityBusyFor = (id: KeyPlatformId | string) =>
  id === 'breezeblue'
    ? breezeConnectivityBusy.value
    : fishConnectivityBusy.value;
const audioEl = ref<HTMLAudioElement | null>(null);
const waveCanvas = ref<HTMLCanvasElement | null>(null);
const lastAudioBlob = ref<Blob | null>(null);
const lastAudioMeta = ref<{
  provider: TtsProvider;
  text: string;
  voice: string;
  rate: number;
  format: TtsExportFormat;
} | null>(null);

let prefsReady = false;

const clampRate = (val: number) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return 1.5;
  return Math.min(2, Math.max(0.5, Math.round(n * 10) / 10));
};

const clampVolumePct = (val: number) =>
  Math.min(200, Math.max(0, Number(val) || 0));

const resolveExportFormat = (value?: string | null): TtsExportFormat => {
  if (provider.value === 'sambert') {
    return getSambertExportFormat(value).value;
  }
  if (provider.value === 'breezeblue') {
    return getBreezeBlueExportFormat(value).value;
  }
  if (provider.value === 'fishaudio') {
    return getFishAudioExportFormat(value).value;
  }
  return getEdgeExportFormat(value).value;
};

const loadPrefs = () => {
  if (typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as {
      provider?: string;
      text?: string;
      rate?: number;
      volume?: number;
      selectedVoice?: string;
      exportFormat?: string;
      dashscopeApiKey?: string;
      breezeApiKey?: string;
      fishApiKey?: string;
      drafts?: unknown;
    };

    if (
      typeof parsed.provider === 'string' &&
      (PROVIDER_VALUES as readonly string[]).includes(parsed.provider)
    ) {
      provider.value = parsed.provider as TtsProvider;
    }
    if (typeof parsed.text === 'string') text.value = parsed.text;
    if (parsed.rate != null) rate.value = clampRate(parsed.rate);
    if (parsed.volume != null) volume.value = clampVolumePct(parsed.volume);
    if (
      typeof parsed.selectedVoice === 'string' &&
      parsed.selectedVoice.trim()
    ) {
      selectedVoice.value = parsed.selectedVoice.trim();
    }
    if (typeof parsed.exportFormat === 'string') {
      exportFormat.value = resolveExportFormat(parsed.exportFormat);
    }
    if (typeof parsed.dashscopeApiKey === 'string') {
      dashscopeApiKey.value = parsed.dashscopeApiKey.trim();
    }
    if (typeof parsed.breezeApiKey === 'string') {
      breezeApiKey.value = parsed.breezeApiKey.trim();
    }
    if (typeof parsed.fishApiKey === 'string') {
      fishApiKey.value = parsed.fishApiKey.trim();
    }
    if (Array.isArray(parsed.drafts)) {
      drafts.value = parsed.drafts
        .filter(
          (d): d is TextDraft =>
            !!d &&
            typeof d === 'object' &&
            typeof (d as TextDraft).id === 'string' &&
            typeof (d as TextDraft).text === 'string' &&
            typeof (d as TextDraft).createdAt === 'number',
        )
        .map(d => ({
          id: d.id,
          text: d.text,
          createdAt: d.createdAt,
        }))
        .slice(0, MAX_DRAFTS);
    }
  } catch {
    /* ignore */
  }
};

const persistPrefs = () => {
  if (!prefsReady || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        provider: provider.value,
        text: text.value,
        rate: rate.value,
        volume: volume.value,
        selectedVoice: selectedVoice.value,
        exportFormat: exportFormat.value,
        dashscopeApiKey: dashscopeApiKey.value.trim(),
        breezeApiKey: breezeApiKey.value.trim(),
        fishApiKey: fishApiKey.value.trim(),
        drafts: drafts.value,
      }),
    );
  } catch {
    /* ignore */
  }
};

const ensureVoiceSelection = (list: TtsVoice[]) => {
  const valid = list.filter((v): v is TtsVoice => !!v && !!v.ShortName);
  if (!valid.length) return;
  if (valid.some(v => v.ShortName === selectedVoice.value)) return;
  if (provider.value === 'sambert') {
    const preferred =
      valid.find(v => v.ShortName === SAMBERT_DEFAULT_VOICE) || valid[0];
    selectedVoice.value = preferred.ShortName;
    return;
  }
  if (provider.value === 'breezeblue') {
    const preferred =
      valid.find(v => v.ShortName === BREEZEBLUE_DEFAULT_VOICE) || valid[0];
    selectedVoice.value = preferred.ShortName;
    return;
  }
  if (provider.value === 'fishaudio') {
    const preferred =
      valid.find(v => v.ShortName === FISH_AUDIO_DEFAULT_VOICE) || valid[0];
    selectedVoice.value = preferred.ShortName;
    return;
  }
  const xiaoxiao = valid.find(v => v.ShortName.includes('XiaoxiaoNeural'));
  selectedVoice.value = xiaoxiao?.ShortName || valid[0].ShortName;
};

let objectUrl = '';
let aborting = false;
/** 朗读 / 流式请求中断 */
let speakAbort: AbortController | null = null;
let audioCtx: AudioContext | null = null;
let gainNode: GainNode | null = null;
let analyserNode: AnalyserNode | null = null;
let mediaSource: MediaElementAudioSourceNode | null = null;
let waveRaf = 0;
let freqData: Uint8Array | null = null;
/** Breeze Blue PCM 流式播放状态（24kHz / s16le / mono） */
const BREEZE_PCM_RATE = 24000;
let pcmStreamActive = false;
let pcmNextTime = 0;
let pcmPending: Uint8Array = new Uint8Array(0);
let pcmSources: AudioBufferSourceNode[] = [];
let pcmEndTimer = 0;

const BAR_COUNT = 48;

const ensureGainGraph = () => {
  if (typeof window === 'undefined') return;

  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return;

  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (!analyserNode) {
    analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 256;
    analyserNode.smoothingTimeConstant = 0.72;
    freqData = new Uint8Array(analyserNode.frequencyBinCount);
  }
  if (!gainNode) {
    gainNode = audioCtx.createGain();
    analyserNode.connect(gainNode);
    gainNode.connect(audioCtx.destination);
  }
};

const ensureAudioGraph = () => {
  const el = audioEl.value;
  if (!el || typeof window === 'undefined') return;

  ensureGainGraph();
  // createMediaElementSource 每个 audio 元素只能调用一次
  if (!mediaSource && audioCtx && analyserNode) {
    mediaSource = audioCtx.createMediaElementSource(el);
    mediaSource.connect(analyserNode);
    // 音量改由 GainNode 控制，元素本身固定满幅
    el.volume = 1;
  }
};

const stopPcmPlayback = () => {
  if (pcmEndTimer) {
    clearTimeout(pcmEndTimer);
    pcmEndTimer = 0;
  }
  for (const src of pcmSources) {
    try {
      src.onended = null;
      src.stop();
    } catch {
      /* ignore */
    }
    try {
      src.disconnect();
    } catch {
      /* ignore */
    }
  }
  pcmSources = [];
  pcmNextTime = 0;
  pcmPending = new Uint8Array(0);
  pcmStreamActive = false;
};

const concatUint8 = (a: Uint8Array, b: Uint8Array) => {
  if (!a.byteLength) return b;
  if (!b.byteLength) return a;
  const out = new Uint8Array(a.byteLength + b.byteLength);
  out.set(a, 0);
  out.set(b, a.byteLength);
  return out;
};

/** 原始 s16le PCM → 可下载的 WAV Blob */
const buildWavFromPcm = (pcm: Uint8Array, sampleRate = BREEZE_PCM_RATE) => {
  const dataSize = pcm.byteLength;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  new Uint8Array(buffer, 44).set(pcm);
  return new Blob([buffer], { type: 'audio/wav' });
};

const schedulePcmChunk = (int16: Int16Array) => {
  if (!int16.length) return;
  ensureGainGraph();
  if (!audioCtx || !analyserNode) return;

  const f32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    f32[i] = int16[i] / 32768;
  }
  const buf = audioCtx.createBuffer(1, f32.length, BREEZE_PCM_RATE);
  buf.copyToChannel(f32, 0);

  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  src.connect(analyserNode);
  const startAt = Math.max(audioCtx.currentTime + 0.03, pcmNextTime);
  src.start(startAt);
  pcmNextTime = startAt + buf.duration;
  pcmSources.push(src);
  src.onended = () => {
    pcmSources = pcmSources.filter(s => s !== src);
  };
};

const getWaveColor = () => {
  if (typeof window === 'undefined') return '#3b82f6';
  const styles = getComputedStyle(document.documentElement);
  return (
    styles.getPropertyValue('--color-primary').trim() ||
    styles.getPropertyValue('--p').trim() ||
    '#3b82f6'
  );
};

const resizeWaveCanvas = () => {
  const canvas = waveCanvas.value;
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width * dpr));
  const h = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
};

const drawWaveFrame = (active: boolean) => {
  const canvas = waveCanvas.value;
  if (!canvas) return;
  resizeWaveCanvas();
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);

  const color = getWaveColor();
  const gap = Math.max(2, width / BAR_COUNT / 4);
  const barWidth = (width - gap * (BAR_COUNT - 1)) / BAR_COUNT;
  const midY = height / 2;

  let values: number[] = [];
  if (active && analyserNode && freqData) {
    analyserNode.getByteFrequencyData(freqData as Uint8Array<ArrayBuffer>);
    const usable = Math.floor(freqData.length * 0.7);
    for (let i = 0; i < BAR_COUNT; i++) {
      const idx = Math.floor((i / BAR_COUNT) * usable);
      values.push(freqData[idx] / 255);
    }
  } else {
    // 空闲 / 暂停：低矮静态波形
    for (let i = 0; i < BAR_COUNT; i++) {
      const t = i / (BAR_COUNT - 1);
      values.push(0.08 + 0.06 * Math.sin(t * Math.PI * 4));
    }
  }

  for (let i = 0; i < BAR_COUNT; i++) {
    const amp = Math.max(0.04, values[i] || 0);
    const barH = Math.max(2, amp * height * 0.9);
    const x = i * (barWidth + gap);
    const y = midY - barH / 2;
    ctx.globalAlpha = active ? 0.55 + amp * 0.45 : 0.28;
    ctx.fillStyle = color;
    const radius = Math.min(barWidth / 2, 3);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, barWidth, barH, radius);
    } else {
      ctx.rect(x, y, barWidth, barH);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};

const stopWaveLoop = () => {
  if (waveRaf) {
    cancelAnimationFrame(waveRaf);
    waveRaf = 0;
  }
};

const startWaveLoop = () => {
  stopWaveLoop();
  const tick = () => {
    const active = playing.value && !paused.value;
    drawWaveFrame(active);
    if (active) {
      waveRaf = requestAnimationFrame(tick);
    } else {
      waveRaf = 0;
    }
  };
  waveRaf = requestAnimationFrame(tick);
};

const applyVolume = (pct = volume.value) => {
  const gain = clampVolumePct(pct) / 100;
  ensureAudioGraph();
  if (gainNode && audioCtx) {
    gainNode.gain.setValueAtTime(gain, audioCtx.currentTime);
  } else if (audioEl.value) {
    // 无 Web Audio 时退回原生上限 100%
    audioEl.value.volume = Math.min(1, gain);
  }
};

const resumeAudioCtx = async () => {
  if (audioEl.value) ensureAudioGraph();
  else ensureGainGraph();
  if (audioCtx && audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }
};

const exportFormatOptions = computed(() => {
  if (provider.value === 'sambert') return SAMBERT_EXPORT_FORMATS;
  if (provider.value === 'breezeblue') return BREEZEBLUE_EXPORT_FORMATS;
  if (provider.value === 'fishaudio') return FISH_AUDIO_EXPORT_FORMATS;
  return EDGE_EXPORT_FORMATS;
});

const footerTip = computed(() => {
  if (provider.value === 'sambert') {
    return '使用阿里云百炼 Sambert，请填写 API Key · 导出支持 MP3 / WAV / OGG';
  }
  if (provider.value === 'breezeblue') {
    return '使用 Breeze Blue，请填写 API Key · 默认大肥鱼音色 · 导出支持 MP3 / WAV / OGG';
  }
  if (provider.value === 'fishaudio') {
    return '使用 Fish Audio · 免费模型 s3-pro-free（不支持语速调节）· 导出支持 MP3 / WAV / OGG';
  }
  return '使用 Edge 在线 TTS，需联网 · 导出支持 MP3 / WAV / OGG';
});

const providerEngineLabel = computed(() => {
  if (provider.value === 'sambert') return '阿里云百炼 Sambert';
  if (provider.value === 'breezeblue') return 'Breeze Blue';
  if (provider.value === 'fishaudio') return 'Fish Audio';
  return 'Microsoft Edge 神经音色';
});

const hasSambertKey = computed(() => !!dashscopeApiKey.value.trim());
const hasBreezeKey = computed(() => !!breezeApiKey.value.trim());
const hasFishKey = computed(() => !!fishApiKey.value.trim());

type KeyPlatformId = 'sambert' | 'breezeblue' | 'fishaudio';

const keyPlatforms: {
  id: KeyPlatformId;
  label: string;
  hint: string;
  placeholder: string;
  inputId: string;
  getKeyUrl: string;
}[] = [
  {
    id: 'sambert',
    label: '阿里云百炼 Sambert',
    hint: 'DashScope / 百炼控制台获取 · 形如 sk-…',
    placeholder: 'sk-…',
    inputId: 'tts-dashscope-key',
    getKeyUrl:
      'https://bailian.console.aliyun.com/?tab=model#/api-key',
  },
  {
    id: 'breezeblue',
    label: 'Breeze Blue',
    hint: '开发者平台 API Keys · 单次合成约 1000 字上限',
    placeholder: 'brz_…',
    inputId: 'tts-breeze-key',
    getKeyUrl: 'https://breezeblue.ai/zh?code=NUMBD2',
  },
  {
    id: 'fishaudio',
    label: 'Fish Audio',
    hint: '官网 Get Started 一键创建 · 免费档 model: s3-pro-free',
    placeholder: 'API Key',
    inputId: 'tts-fish-key',
    getKeyUrl: 'https://fish.audio/?aff=YZTX7GGWRHWIQ',
  },
];

const keyVisibility = reactive<Record<KeyPlatformId, boolean>>({
  sambert: false,
  breezeblue: false,
  fishaudio: false,
});

const getPlatformKey = (id: KeyPlatformId) => {
  if (id === 'sambert') return dashscopeApiKey.value;
  if (id === 'breezeblue') return breezeApiKey.value;
  return fishApiKey.value;
};

const setPlatformKey = (id: KeyPlatformId, value: string) => {
  if (id === 'sambert') dashscopeApiKey.value = value;
  else if (id === 'breezeblue') breezeApiKey.value = value;
  else fishApiKey.value = value;
};

const hasPlatformKey = (id: KeyPlatformId) => !!getPlatformKey(id).trim();

const clearPlatformKey = (id: KeyPlatformId) => {
  setPlatformKey(id, '');
};

const toggleKeyVisibility = (id: KeyPlatformId) => {
  keyVisibility[id] = !keyVisibility[id];
};

const onPlatformKeyInput = (id: KeyPlatformId, event: Event) => {
  const target = event.target as HTMLInputElement | null;
  setPlatformKey(id, target?.value ?? '');
};

const configuredKeyCount = computed(
  () => keyPlatforms.filter(p => hasPlatformKey(p.id)).length,
);

const currentProviderNeedsKey = computed(
  () =>
    provider.value === 'sambert' ||
    provider.value === 'breezeblue' ||
    provider.value === 'fishaudio',
);

const currentProviderHasKey = computed(() => {
  if (provider.value === 'sambert') return hasSambertKey.value;
  if (provider.value === 'breezeblue') return hasBreezeKey.value;
  if (provider.value === 'fishaudio') return hasFishKey.value;
  return true;
});

const activeKeyPlatformId = computed<KeyPlatformId | null>(() => {
  if (
    provider.value === 'sambert' ||
    provider.value === 'breezeblue' ||
    provider.value === 'fishaudio'
  ) {
    return provider.value;
  }
  return null;
});

const currentProviderGetKeyUrl = computed(() => {
  const id = activeKeyPlatformId.value;
  if (!id) return '';
  return keyPlatforms.find(p => p.id === id)?.getKeyUrl || '';
});

const resetKeyVisibility = () => {
  keyVisibility.sambert = false;
  keyVisibility.breezeblue = false;
  keyVisibility.fishaudio = false;
};

const onKeyDialogClosed = () => {
  resetKeyVisibility();
};

const openKeyDialog = () => {
  keyDialogRef.value?.showModal();
  const focusId =
    activeKeyPlatformId.value ||
    keyPlatforms.find(p => !hasPlatformKey(p.id))?.id ||
    keyPlatforms[0]?.id;
  if (!focusId) return;
  requestAnimationFrame(() => {
    const el = document.getElementById(
      keyPlatforms.find(p => p.id === focusId)?.inputId || '',
    ) as HTMLInputElement | null;
    el?.focus();
  });
};

const closeKeyDialog = () => {
  resetKeyVisibility();
  keyDialogRef.value?.close();
};

const filteredVoices = computed(() => {
  const list = onlyZhVoices(voices.value);
  const keyword = voiceQuery.value.trim().toLowerCase();

  const matched = !keyword
    ? list
    : list.filter(v => {
        const haystack = [
          v.ShortName,
          v.FriendlyName,
          v.Locale,
          'Style' in v ? String((v as SambertVoice | BreezeBlueVoice).Style) : '',
        ]
          .join(' ')
          .toLowerCase();

        return haystack.includes(keyword);
      });

  if (provider.value === 'sambert') {
    return sortSambertVoices(matched as SambertVoice[]);
  }
  if (provider.value === 'breezeblue') {
    return sortBreezeBlueVoices(matched as BreezeBlueVoice[]);
  }
  if (provider.value === 'fishaudio') {
    return sortFishAudioVoices(matched as FishAudioVoice[]);
  }
  return sortEdgeVoices(matched as EdgeVoice[]);
});

type VoiceGenderGroup = {
  gender: string;
  label: string;
  voices: TtsVoice[];
};

type VoiceLangGroup = {
  locale: string;
  label: string;
  total: number;
  genders: VoiceGenderGroup[];
};

const GENDER_ORDER: string[] = ['Male', 'Female', 'Neutral'];

const LANG_ORDER: string[] = [
  'zh-CN',
  'zh-CN-liaoning',
  'zh-CN-shaanxi',
  'zh-TW',
  'zh-HK',
  'zh',
];

const genderLabel = (gender: string) => {
  if (gender === 'Male') return '男声';
  if (gender === 'Female') return '女声';
  if (gender === 'Neutral') return '中性';
  return gender;
};

const localeLabel = (locale: string) => {
  if (locale === 'zh-CN') return '普通话';
  if (locale.startsWith('zh-CN-liaoning')) return '辽宁话';
  if (locale.startsWith('zh-CN-shaanxi')) return '陕西话';
  if (locale.startsWith('zh-TW')) return '台湾腔';
  if (locale.startsWith('zh-HK')) return '粤语';
  if (locale.startsWith('zh')) return '中文';
  return locale;
};

const sortVoiceList = (list: TtsVoice[]) =>
  [...list]
    .filter((v): v is TtsVoice => !!v && !!v.ShortName && !!v.FriendlyName)
    .sort((a, b) =>
      a.FriendlyName.localeCompare(b.FriendlyName, 'zh'),
    );

/** 按“语言 → 性别”分组，方便在弹窗中快速定位百炼等大量音色 */
const voiceGroups = computed<VoiceLangGroup[]>(() => {
  const map = new Map<string, Map<string, TtsVoice[]>>();
  for (const v of filteredVoices.value) {
    if (!v || !v.ShortName || !v.Locale) continue;
    const langMap = map.get(v.Locale);
    const gender = v.Gender;
    if (langMap) {
      const bucket = langMap.get(gender) || [];
      bucket.push(v);
      langMap.set(gender, bucket);
    } else {
      map.set(v.Locale, new Map([[gender, [v]]]));
    }
  }

  const orderedLangs = [...map.keys()].sort((a, b) => {
    const ia = LANG_ORDER.indexOf(a);
    const ib = LANG_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  const result: VoiceLangGroup[] = [];
  for (const lang of orderedLangs) {
    const genderMap = map.get(lang);
    if (!genderMap) continue;
    const genders: VoiceGenderGroup[] = [];
    for (const gender of GENDER_ORDER) {
      const voices = genderMap.get(gender);
      if (voices?.length) {
        genders.push({
          gender,
          label: genderLabel(gender),
          voices: sortVoiceList(voices),
        });
      }
    }
    for (const [gender, voices] of genderMap) {
      if (!GENDER_ORDER.includes(gender)) {
        genders.push({
          gender,
          label: genderLabel(gender),
          voices: sortVoiceList(voices),
        });
      }
    }
    result.push({
      locale: lang,
      label: localeLabel(lang),
      total: [...genderMap.values()].reduce((n, v) => n + v.length, 0),
      genders,
    });
  }
  return result;
});

const canSpeak = computed(() => {
  if (!text.value.trim() || !selectedVoice.value || busy.value) return false;
  if (provider.value === 'sambert' && !hasSambertKey.value) return false;
  if (provider.value === 'breezeblue' && !hasBreezeKey.value) return false;
  if (provider.value === 'fishaudio' && !hasFishKey.value) return false;
  return true;
});

const canDownload = computed(() => {
  if (!text.value.trim() || !selectedVoice.value || busy.value) return false;
  if (provider.value === 'sambert' && !hasSambertKey.value) return false;
  if (provider.value === 'breezeblue' && !hasBreezeKey.value) return false;
  if (provider.value === 'fishaudio' && !hasFishKey.value) return false;
  return true;
});

const speakerAriaLabel = computed(() => {
  if (busy.value && busyMode.value === 'speak') return '合成中';
  if (playing.value && !paused.value) return '暂停朗读';
  if (paused.value) return '继续朗读';
  return '开始朗读';
});

const exportFormatLabel = computed(() => {
  if (provider.value === 'sambert') {
    return getSambertExportFormat(exportFormat.value).label;
  }
  if (provider.value === 'breezeblue') {
    return getBreezeBlueExportFormat(exportFormat.value).label;
  }
  if (provider.value === 'fishaudio') {
    return getFishAudioExportFormat(exportFormat.value).label;
  }
  return getEdgeExportFormat(exportFormat.value).label;
});

const selectedMeta = computed(
  () =>
    voices.value.find((v): v is TtsVoice => !!v && v.ShortName === selectedVoice.value) ||
    null,
);

const isBreezeBlueVoice = (v: TtsVoice): v is BreezeBlueVoice =>
  typeof v.ShortName === 'string' && v.ShortName.startsWith('voc_');

const isFishAudioVoice = (v: TtsVoice): v is FishAudioVoice =>
  typeof v.ShortName === 'string' && isFishAudioVoiceId(v.ShortName);

const isSambertVoice = (v: TtsVoice): v is SambertVoice =>
  typeof v.ShortName === 'string' && v.ShortName.startsWith('sambert-');

const voiceChipLabel = (v: TtsVoice) => {
  if (isFishAudioVoice(v)) return shortFishAudioVoiceName(v);
  if (isBreezeBlueVoice(v)) return shortBreezeBlueVoiceName(v);
  if (isSambertVoice(v)) return shortSambertVoiceName(v);
  return shortVoiceName(v);
};

const voiceTitle = (v: TtsVoice) => {
  if (isFishAudioVoice(v)) return friendlyFishAudioVoiceLabel(v);
  if (isBreezeBlueVoice(v)) return friendlyBreezeBlueVoiceLabel(v);
  if (isSambertVoice(v)) return friendlySambertVoiceLabel(v);
  return friendlyVoiceLabel(v);
};

/**
 * 列表主名：只取人名/别名部分，去掉「· 女声 · 标准女声」这类冗余后缀。
 * Edge 别名形如「晓晓（女声，普通话）」→ 提取「晓晓」。
 */
const voiceShortName = (v: TtsVoice) => {
  // 大肥鱼 / Fish 名称完整保留
  if (isBreezeBlueVoice(v) || isFishAudioVoice(v)) return v.FriendlyName;

  const raw = isSambertVoice(v)
    ? v.FriendlyName
    : shortVoiceName(v as EdgeVoice);

  const head = raw.split(/[·（(]/)[0]?.trim() ?? raw;
  return head || raw;
};

/** 副信息：风格 / 方言，作为小字标签（性别已单独成列，不重复） */
const voiceMeta = (v: TtsVoice) => {
  if (isFishAudioVoice(v) || isBreezeBlueVoice(v) || isSambertVoice(v)) {
    return v.Style;
  }

  const raw = shortVoiceName(v as EdgeVoice);
  const inner = /[（(]([^）)]+)[）)]/.exec(raw)?.[1];
  if (inner) {
    // 别名内形如「女声，普通话」→ 只保留方言 / 特征部分
    const rest = inner
      .split(/[,，]/)
      .map(s => s.trim())
      .filter(s => s && !/^[男女]声$/.test(s));
    if (rest.length) return rest.join(' · ');
  }

  return v.Locale.split('-')[0]?.toUpperCase() ?? '';
};

const selectedVoiceLabel = computed(() => {
  if (selectedMeta.value) {
    // 折叠态也展示完整描述（含男女），避免只剩名字
    return voiceTitle(selectedMeta.value);
  }
  return selectedVoice.value.replace(/^.*-/, '') || selectedVoice.value;
});

const openVoiceDialog = () => {
  voiceDialogRef.value?.showModal();
};

const closeVoiceDialog = () => {
  stopPreview();
  voiceDialogRef.value?.close();
};

const pickVoice = (v: TtsVoice) => {
  selectedVoice.value = v.ShortName;
  closeVoiceDialog();
};

/** 试听指定音色：合成一段固定文本并用独立 Audio 播放，不干扰主界面 */
const previewVoice = async (v: TtsVoice) => {
  if (!v || !v.ShortName) return;
  // 点击新音色：打断上一段试听
  if (previewAudioEl.value) {
    previewAudioEl.value.pause();
    previewAudioEl.value = null;
  }
  if (previewingVoice.value && previewingVoice.value !== v.ShortName) {
    previewingVoice.value = null;
  }
  if (previewingVoice.value === v.ShortName) {
    stopPreview();
    return;
  }

  // 先停止主界面播放，避免两段音频混叠
  stop();

  previewBusy.value = true;
  previewingVoice.value = v.ShortName;

  const originalVoice = selectedVoice.value;
  selectedVoice.value = v.ShortName;

  try {
    const { blob } = await synthesize(PREVIEW_TEXT, 'mp3', false);
    if (previewingVoice.value !== v.ShortName) {
      // 用户已经切换到了另一个音色，丢弃本次结果
      return;
    }

    const audio = new Audio(URL.createObjectURL(blob));
    previewAudioEl.value = audio;
    audio.play().catch(err => {
      // 之前这里静默吞掉，播放失败时用户看不到任何提示
      if (previewingVoice.value !== v.ShortName) return;
      previewingVoice.value = null;
      previewAudioEl.value = null;
      errorMessage.value =
        '试听失败：音频无法播放' + (err?.message ? `（${err.message}）` : '');
    });
    const onEnded = () => {
      if (previewingVoice.value === v.ShortName) {
        previewingVoice.value = null;
        previewAudioEl.value = null;
      }
      URL.revokeObjectURL(audio.src);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
    const onError = () => {
      if (previewingVoice.value === v.ShortName) {
        previewingVoice.value = null;
        previewAudioEl.value = null;
      }
      URL.revokeObjectURL(audio.src);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
  } catch (e: any) {
    if (previewingVoice.value === v.ShortName) {
      previewingVoice.value = null;
      previewAudioEl.value = null;
    }
    errorMessage.value = '试听失败：' + (e?.message || '未知错误');
  } finally {
    previewBusy.value = false;
    selectedVoice.value = originalVoice;
  }
};

const stopPreview = () => {
  previewingVoice.value = null;
  previewBusy.value = false;
};

const clearCachedAudio = () => {
  lastAudioBlob.value = null;
  lastAudioMeta.value = null;
};

const switchProvider = async (next: TtsProvider) => {
  if (provider.value === next || busy.value) return;
  stop();
  stopPreview();
  clearCachedAudio();
  provider.value = next;
  exportFormat.value = resolveExportFormat(exportFormat.value);
  errorMessage.value = '';
  if (next !== 'fishaudio') {
    fishConnectivityTip.value = '';
    fishConnectivityOk.value = null;
  }
  if (next !== 'breezeblue') {
    breezeConnectivityTip.value = '';
    breezeConnectivityOk.value = null;
  }
  closeVoiceDialog();

  const trimmed = text.value.trim();
  const isDefaultEdgeText = trimmed === EDGE_DEFAULT_TEXT;
  const isDefaultSambertText = trimmed === SAMBERT_DEFAULT_TEXT;
  const isDefaultBreezeText = trimmed === BREEZEBLUE_DEFAULT_TEXT;
  const isDefaultFishText = trimmed === FISH_AUDIO_DEFAULT_TEXT;
  const isAnyDefault =
    isDefaultEdgeText ||
    isDefaultSambertText ||
    isDefaultBreezeText ||
    isDefaultFishText ||
    !trimmed;

  if (isAnyDefault) {
    if (next === 'sambert') text.value = SAMBERT_DEFAULT_TEXT;
    else if (next === 'breezeblue') text.value = BREEZEBLUE_DEFAULT_TEXT;
    else if (next === 'fishaudio') text.value = FISH_AUDIO_DEFAULT_TEXT;
    else text.value = EDGE_DEFAULT_TEXT;
  }

  await loadVoices();
};

watch(filteredVoices, list => {
  const valid = list.filter((v): v is TtsVoice => !!v && !!v.ShortName);
  if (!valid.length) return;
  // 当前筛选下没有已选音色时，才回退；优先保留本地缓存的选择
  if (!valid.some(v => v.ShortName === selectedVoice.value)) {
    ensureVoiceSelection(valid);
  }
});

watch(volume, val => {
  applyVolume(val);
});

watch(
  [
    provider,
    text,
    rate,
    volume,
    selectedVoice,
    exportFormat,
    dashscopeApiKey,
    breezeApiKey,
    fishApiKey,
    drafts,
  ],
  () => {
    persistPrefs();
  },
  { deep: true },
);

const canAddDraft = computed(() => !!text.value.trim() && !busy.value);

const createDraftId = () =>
  `draft-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const draftPreview = (content: string, max = 72) => {
  const oneLine = content.replace(/\s+/g, ' ').trim();
  if (oneLine.length <= max) return oneLine;
  return `${oneLine.slice(0, max)}…`;
};

const formatDraftTime = (ts: number) => {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const openDraftDialog = () => {
  draftDialogRef.value?.showModal();
};

const closeDraftDialog = () => {
  draftDialogRef.value?.close();
};

/** 将当前输入存入草稿列表，并清空输入框 */
const addDraft = () => {
  const trimmed = text.value.trim();
  if (!trimmed || busy.value) return;

  drafts.value = [
    {
      id: createDraftId(),
      text: trimmed,
      createdAt: Date.now(),
    },
    ...drafts.value,
  ].slice(0, MAX_DRAFTS);

  text.value = '';
};

const applyDraft = (draft: TextDraft) => {
  if (!draft?.text || busy.value) return;
  text.value = draft.text;
  closeDraftDialog();
};

const removeDraft = (id: string) => {
  drafts.value = drafts.value.filter(d => d.id !== id);
};

const clearDrafts = () => {
  drafts.value = [];
};

watch(hasSambertKey, hasKey => {
  if (
    provider.value === 'sambert' &&
    hasKey &&
    /API Key 配置中填写百炼/.test(statusTip.value)
  ) {
    statusTip.value = '';
  }
});

watch(hasBreezeKey, hasKey => {
  if (
    provider.value === 'breezeblue' &&
    hasKey &&
    /API Key 配置中填写 Breeze Blue/.test(statusTip.value)
  ) {
    statusTip.value = '';
  }
});

watch(hasFishKey, hasKey => {
  if (
    provider.value === 'fishaudio' &&
    hasKey &&
    /API Key 配置中填写 Fish Audio/.test(statusTip.value)
  ) {
    statusTip.value = '';
  }
});

type ProviderConnectivityResponse = {
  ok: boolean;
  message: string;
  dns?: { ok: boolean; ms: number; addresses?: string[]; error?: string };
  tcp?: { ok: boolean; ms: number; address?: string; error?: string };
  https?: { ok: boolean; ms: number; status?: number; error?: string };
};

const runConnectivityCheck = async (target: 'fishaudio' | 'breezeblue') => {
  const busyRef =
    target === 'breezeblue' ? breezeConnectivityBusy : fishConnectivityBusy;
  const okRef =
    target === 'breezeblue' ? breezeConnectivityOk : fishConnectivityOk;
  const tipRef =
    target === 'breezeblue' ? breezeConnectivityTip : fishConnectivityTip;
  const endpoint =
    target === 'breezeblue'
      ? '/api/breezeblue-tts/connectivity'
      : '/api/fish-audio-tts/connectivity';
  const unreachable =
    target === 'breezeblue' ? 'Breeze Blue 不可达' : 'Fish Audio 不可达';

  if (busyRef.value) return;
  busyRef.value = true;
  okRef.value = null;
  tipRef.value = '正在检测 DNS / TCP / HTTPS…';
  errorMessage.value = '';
  try {
    const data = await $fetch<ProviderConnectivityResponse>(endpoint);
    okRef.value = !!data?.ok;
    tipRef.value = data?.message || (data?.ok ? '可达' : '不可达');
    if (data?.ok) {
      statusTip.value = data.message;
      errorMessage.value = '';
    } else {
      statusTip.value = '';
      errorMessage.value = data?.message || unreachable;
    }
  } catch (e: any) {
    okRef.value = false;
    const msg = e?.data?.message || e?.message || '连通性检测失败';
    tipRef.value = msg;
    errorMessage.value = msg;
    statusTip.value = '';
  } finally {
    busyRef.value = false;
  }
};

const checkFishConnectivity = () => runConnectivityCheck('fishaudio');
const checkBreezeConnectivity = () => runConnectivityCheck('breezeblue');

const checkCurrentConnectivity = () => {
  if (provider.value === 'breezeblue') return checkBreezeConnectivity();
  if (provider.value === 'fishaudio') return checkFishConnectivity();
};

const checkConnectivityFor = (id: KeyPlatformId | string) => {
  if (id === 'breezeblue') return checkBreezeConnectivity();
  if (id === 'fishaudio') return checkFishConnectivity();
};

const revokeUrl = () => {
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
    objectUrl = '';
  }
};

/** 仅停止播放，保留已合成音频供下载 */
const stop = () => {
  aborting = true;
  try {
    speakAbort?.abort();
  } catch {
    /* ignore */
  }
  speakAbort = null;
  stopPcmPlayback();
  const el = audioEl.value;
  if (el) {
    el.pause();
    el.removeAttribute('src');
    el.load();
  }
  revokeUrl();
  busy.value = false;
  busyMode.value = '';
  playing.value = false;
  paused.value = false;
  drawWaveFrame(false);
};

const readStreamErrorMessage = async (res: Response, fallback: string) => {
  try {
    const text = await res.text();
    if (!text) return fallback;
    try {
      const json = JSON.parse(text) as { message?: string; statusMessage?: string };
      return String(json.message || json.statusMessage || fallback);
    } catch {
      return text.slice(0, 240) || fallback;
    }
  } catch {
    return fallback;
  }
};

/**
 * Breeze Blue 低延迟流式播放：官方默认 PCM（24kHz s16le），
 * 用 Web Audio 排队播放，首包即可出声；收齐后封成 WAV 供下载缓存。
 */
const playBreezeBluePcmStream = async (
  response: Response,
  signal: AbortSignal,
): Promise<Blob> => {
  if (!response.body) throw new Error('未返回音频流');

  stopPcmPlayback();
  pcmStreamActive = true;
  ensureGainGraph();
  await resumeAudioCtx();
  applyVolume();

  const reader = response.body.getReader();
  const pcmChunks: Uint8Array[] = [];
  let started = false;

  const feed = (bytes: Uint8Array) => {
    if (!bytes.byteLength) return;
    const copy = bytes.slice();
    pcmChunks.push(copy);
    const merged = concatUint8(pcmPending, copy);
    const even = merged.byteLength - (merged.byteLength % 2);
    if (even <= 0) {
      pcmPending = merged;
      return;
    }
    pcmPending = merged.slice(even);
    // 拷到独立 buffer，保证 Int16Array 按偶数字节对齐
    const aligned = merged.slice(0, even);
    const int16 = new Int16Array(
      aligned.buffer,
      aligned.byteOffset,
      aligned.byteLength / 2,
    );
    schedulePcmChunk(int16);

    if (!started) {
      started = true;
      playing.value = true;
      paused.value = false;
      busy.value = false;
      busyMode.value = '';
      startWaveLoop();
    }
  };

  try {
    while (true) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      const { done, value } = await reader.read();
      if (done) break;
      if (value?.byteLength) feed(value);
    }
  } catch (e) {
    try {
      await reader.cancel();
    } catch {
      /* ignore */
    }
    throw e;
  }

  if (pcmPending.byteLength) {
    // 丢弃末尾半个采样，保持对齐
    pcmPending = new Uint8Array(0);
  }

  const totalLen = pcmChunks.reduce((n, c) => n + c.byteLength, 0);
  if (!totalLen) throw new Error('Breeze Blue 返回空音频');
  const pcmAll = new Uint8Array(totalLen);
  let offset = 0;
  for (const c of pcmChunks) {
    pcmAll.set(c, offset);
    offset += c.byteLength;
  }
  // 保证偶数字节
  const evenAll =
    pcmAll.byteLength % 2 === 0
      ? pcmAll
      : pcmAll.slice(0, pcmAll.byteLength - 1);
  const wavBlob = buildWavFromPcm(evenAll);

  if (!started) {
    // 极端情况：整段极短，补一次调度
    const int16 = new Int16Array(
      evenAll.buffer,
      evenAll.byteOffset,
      evenAll.byteLength / 2,
    );
    schedulePcmChunk(int16);
    playing.value = true;
    paused.value = false;
    startWaveLoop();
  }

  // 等排程播完再清状态
  if (audioCtx && pcmNextTime > audioCtx.currentTime) {
    const waitMs = Math.ceil((pcmNextTime - audioCtx.currentTime) * 1000) + 40;
    await new Promise<void>(resolve => {
      if (pcmEndTimer) clearTimeout(pcmEndTimer);
      pcmEndTimer = window.setTimeout(() => {
        pcmEndTimer = 0;
        resolve();
      }, waitMs) as unknown as number;
      const onAbort = () => {
        if (pcmEndTimer) clearTimeout(pcmEndTimer);
        pcmEndTimer = 0;
        resolve();
      };
      signal.addEventListener('abort', onAbort, { once: true });
    });
  }

  if (!aborting && !signal.aborted) {
    playing.value = false;
    paused.value = false;
    pcmStreamActive = false;
    drawWaveFrame(false);
  }

  return wavBlob;
};

const buildFileName = () => {
  const voiceKey =
    selectedVoice.value.replace(/[^a-zA-Z0-9_-]/g, '') || 'voice';
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const ext =
    provider.value === 'sambert'
      ? getSambertExportFormat(exportFormat.value).ext
      : provider.value === 'breezeblue'
        ? getBreezeBlueExportFormat(exportFormat.value).ext
        : provider.value === 'fishaudio'
          ? getFishAudioExportFormat(exportFormat.value).ext
          : getEdgeExportFormat(exportFormat.value).ext;
  return `tts-${voiceKey}-${rate.value.toFixed(1)}x-${stamp}.${ext}`;
};

const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

const readFetchErrorMessage = async (e: any, fallback: string) => {
  // responseType: 'blob' 时错误体在 Blob 里，优先解析出服务端真实 message，
  // 否则会被 ofetch 的 statusMessage（"Server Error"）抢先返回
  const data = e?.data;
  if (data instanceof Blob) {
    try {
      const text = await data.text();
      const json = JSON.parse(text);
      const msg = json?.message || json?.data?.message || json?.statusMessage;
      if (typeof msg === 'string' && msg.trim()) {
        return msg.trim();
      }
    } catch {
      /* ignore */
    }
  }

  const fromFields =
    e?.data?.message ||
    e?.data?.statusMessage ||
    e?.statusMessage ||
    e?.message;
  if (typeof fromFields === 'string' && fromFields.trim()) {
    // ofetch 常把 body 摘要拼进 message；优先拆出可读中文
    const m = fromFields.match(/"message"\s*:\s*"((?:\\.|[^"\\])*)"/);
    if (m?.[1]) {
      try {
        return JSON.parse(`"${m[1]}"`);
      } catch {
        return m[1];
      }
    }
    if (!/^\[(?:GET|POST|PUT|DELETE|PATCH)\]/i.test(fromFields)) {
      return fromFields;
    }
  }

  return fallback;
};

const synthesize = async (
  content: string,
  format: TtsExportFormat = 'mp3',
  saveCache = true,
) => {
  const locale = selectedMeta.value?.Locale || 'zh-CN';
  try {
    let blob: Blob;
    let resolvedFormat: TtsExportFormat;

    if (provider.value === 'sambert') {
      const apiKey = dashscopeApiKey.value.trim();
      if (!apiKey) {
        throw new Error('请填写阿里云百炼 API Key');
      }
      const formatConfig = getSambertExportFormat(format);
      resolvedFormat = formatConfig.value;
      // 音量与 Edge 一致，由页面 GainNode 控制；接口固定默认音量
      blob = await $fetch<Blob>('/api/sambert-tts/speak', {
        method: 'POST',
        body: {
          text: content,
          voice: selectedVoice.value,
          rate: rate.value,
          volume: 50,
          format: formatConfig.value,
          apiKey,
        },
        responseType: 'blob',
      });
    } else if (provider.value === 'breezeblue') {
      const apiKey = breezeApiKey.value.trim();
      if (!apiKey) {
        throw new Error('请填写 Breeze Blue API Key');
      }
      const formatConfig = getBreezeBlueExportFormat(format);
      resolvedFormat = formatConfig.value;
      // 下载仍收齐完整文件；服务端 mp3/wav 走上游 /stream 代理
      blob = await $fetch<Blob>('/api/breezeblue-tts/speak', {
        method: 'POST',
        body: {
          text: content,
          voice: selectedVoice.value,
          rate: rate.value,
          format: formatConfig.value,
          languageCode: 'zh',
          apiKey,
          stream: formatConfig.value !== 'ogg',
        },
        responseType: 'blob',
      });
    } else if (provider.value === 'fishaudio') {
      const apiKey = fishApiKey.value.trim();
      if (!apiKey) {
        throw new Error('请填写 Fish Audio API Key');
      }
      const formatConfig = getFishAudioExportFormat(format);
      resolvedFormat = formatConfig.value;
      blob = await $fetch<Blob>('/api/fish-audio-tts/speak', {
        method: 'POST',
        body: {
          text: content,
          voice: selectedVoice.value,
          rate: rate.value,
          format: formatConfig.value,
          apiKey,
        },
        responseType: 'blob',
      });
    } else {
      const formatConfig = getEdgeExportFormat(format);
      resolvedFormat = formatConfig.value;
      blob = await $fetch<Blob>('/api/edge-tts/speak', {
        method: 'POST',
        body: {
          text: content,
          voice: selectedVoice.value,
          rate: rate.value,
          locale,
          format: formatConfig.value,
        },
        responseType: 'blob',
      });
    }

    if (saveCache) {
      lastAudioBlob.value = blob;
      lastAudioMeta.value = {
        provider: provider.value,
        text: content,
        voice: selectedVoice.value,
        rate: rate.value,
        format: resolvedFormat,
      };
    }
    return { blob, locale, format: resolvedFormat };
  } catch (e: any) {
    const msg = await readFetchErrorMessage(e, '合成失败，请检查网络后重试');
    throw new Error(msg);
  }
};

const onAudioPlay = () => {
  playing.value = true;
  paused.value = false;
  startWaveLoop();
};
const onAudioPause = () => {
  if (audioEl.value && !audioEl.value.ended) {
    paused.value = true;
    drawWaveFrame(false);
  }
};
const onAudioEnded = () => {
  playing.value = false;
  paused.value = false;
  drawWaveFrame(false);
};

const pause = async () => {
  if (pcmStreamActive && audioCtx) {
    try {
      await audioCtx.suspend();
      paused.value = true;
      drawWaveFrame(false);
    } catch {
      /* ignore */
    }
    return;
  }
  audioEl.value?.pause();
};
const resume = async () => {
  try {
    await resumeAudioCtx();
    if (pcmStreamActive && audioCtx) {
      paused.value = false;
      playing.value = true;
      startWaveLoop();
      return;
    }
    await audioEl.value?.play();
  } catch {
    errorMessage.value = '播放失败，请重试';
  }
};

const toggleSpeak = async () => {
  if (busy.value && busyMode.value === 'speak') return;

  if (playing.value && !paused.value) {
    await pause();
    return;
  }
  if (paused.value) {
    await resume();
    return;
  }
  await speakText(text.value);
};

const speakText = async (content: string) => {
  const trimmed = content.trim();
  if (!trimmed || !selectedVoice.value) return;

  stop();
  aborting = false;
  busy.value = true;
  busyMode.value = 'speak';
  errorMessage.value = '';

  const meta = selectedMeta.value;
  const voiceTip = meta ? voiceTitle(meta) : selectedVoice.value;

  try {
    // Breeze Blue：官方 /stream + PCM，降低首包延迟
    if (provider.value === 'breezeblue') {
      const apiKey = breezeApiKey.value.trim();
      if (!apiKey) throw new Error('请填写 Breeze Blue API Key');

      statusTip.value = '正在流式合成…';
      speakAbort = new AbortController();
      const signal = speakAbort.signal;

      const res = await fetch('/api/breezeblue-tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          voice: selectedVoice.value,
          rate: rate.value,
          format: 'wav',
          languageCode: 'zh',
          apiKey,
          stream: true,
          streamFormat: 'pcm',
        }),
        signal,
      });

      if (!res.ok) {
        throw new Error(
          await readStreamErrorMessage(res, 'Breeze Blue 流式合成失败'),
        );
      }

      statusTip.value = `正在流式播放 · ${voiceTip}`;
      const blob = await playBreezeBluePcmStream(res, signal);
      if (aborting) return;

      lastAudioBlob.value = blob;
      lastAudioMeta.value = {
        provider: 'breezeblue',
        text: trimmed,
        voice: selectedVoice.value,
        rate: rate.value,
        format: 'wav',
      };
      statusTip.value = '';
      return;
    }

    statusTip.value = '正在合成语音…';
    const { blob } = await synthesize(trimmed, 'mp3');
    if (aborting) return;

    revokeUrl();
    objectUrl = URL.createObjectURL(blob);

    const el = audioEl.value;
    if (!el) throw new Error('音频播放器未就绪');

    el.src = objectUrl;
    await resumeAudioCtx();
    applyVolume();
    await el.play();
    statusTip.value = `正在播放 · ${voiceTip}`;
  } catch (e: any) {
    if (!aborting && e?.name !== 'AbortError') {
      errorMessage.value = e?.message || '合成失败，请检查网络后重试';
      statusTip.value = '';
    }
  } finally {
    speakAbort = null;
    busy.value = false;
    busyMode.value = '';
  }
};

const download = async () => {
  const trimmed = text.value.trim();
  if (!trimmed || !selectedVoice.value || busy.value) return;

  errorMessage.value = '';
  const fmt = resolveExportFormat(exportFormat.value);

  const cached =
    lastAudioBlob.value &&
    lastAudioMeta.value?.provider === provider.value &&
    lastAudioMeta.value?.text === trimmed &&
    lastAudioMeta.value?.voice === selectedVoice.value &&
    lastAudioMeta.value?.rate === rate.value &&
    lastAudioMeta.value?.format === fmt;

  if (cached && lastAudioBlob.value) {
    triggerDownload(lastAudioBlob.value, buildFileName());
    statusTip.value = `已开始下载 ${fmt.toUpperCase()}`;
    return;
  }

  aborting = false;
  busy.value = true;
  busyMode.value = 'download';
  statusTip.value = `正在合成 ${fmt.toUpperCase()} 并准备下载…`;

  try {
    const { blob } = await synthesize(trimmed, fmt);
    if (aborting) return;
    triggerDownload(blob, buildFileName());
    statusTip.value = `已开始下载 ${fmt.toUpperCase()}`;
  } catch (e: any) {
    if (!aborting) {
      errorMessage.value = e?.message || '下载失败，请重试';
      statusTip.value = '';
    }
  } finally {
    busy.value = false;
    busyMode.value = '';
  }
};

const loadSambertVoices = async () => {
  statusTip.value = '正在加载 Sambert 音色…';
  try {
    const data = await $fetch<{ voices: SambertVoice[] }>(
      '/api/sambert-tts/voices',
    );
    if (data?.voices?.length) {
      voices.value = sortSambertVoices(onlyZhVoices(data.voices));
      ensureVoiceSelection(voices.value);
      statusTip.value = hasSambertKey.value
        ? ''
        : '请先在 API Key 配置中填写百炼密钥';
      return;
    }
  } catch (e: any) {
    console.warn('Sambert voices API failed, using fallback', e);
  }

  voices.value = sortSambertVoices(onlyZhVoices(SAMBERT_VOICES));
  ensureVoiceSelection(voices.value);
  statusTip.value = hasSambertKey.value
    ? '已使用内置 Sambert 音色列表'
    : '已加载音色；请先在 API Key 配置中填写百炼密钥';
};

const loadBreezeBlueVoices = async () => {
  statusTip.value = '正在加载 Breeze Blue 音色…';
  try {
    const data = await $fetch<{ voices: BreezeBlueVoice[] }>(
      '/api/breezeblue-tts/voices',
    );
    if (data?.voices?.length) {
      voices.value = sortBreezeBlueVoices(onlyZhVoices(data.voices));
      ensureVoiceSelection(voices.value);
      statusTip.value = hasBreezeKey.value
        ? ''
        : '请先在 API Key 配置中填写 Breeze Blue 密钥';
      return;
    }
  } catch (e: any) {
    console.warn('Breeze Blue voices API failed, using fallback', e);
  }

  voices.value = sortBreezeBlueVoices(onlyZhVoices(BREEZEBLUE_VOICES));
  ensureVoiceSelection(voices.value);
  statusTip.value = hasBreezeKey.value
    ? '已使用内置大肥鱼音色'
    : '已加载大肥鱼音色；请先在 API Key 配置中填写 Breeze Blue 密钥';
};

const loadFishAudioVoices = async () => {
  statusTip.value = '正在加载 Fish Audio 音色…';
  try {
    const data = await $fetch<{ voices: FishAudioVoice[] }>(
      '/api/fish-audio-tts/voices',
    );
    if (data?.voices?.length) {
      voices.value = sortFishAudioVoices(onlyZhVoices(data.voices));
      ensureVoiceSelection(voices.value);
      statusTip.value = hasFishKey.value
        ? ''
        : '请先在 API Key 配置中填写 Fish Audio 密钥';
      return;
    }
  } catch (e: any) {
    console.warn('Fish Audio voices API failed, using fallback', e);
  }

  voices.value = sortFishAudioVoices(onlyZhVoices(FISH_AUDIO_VOICES));
  ensureVoiceSelection(voices.value);
  statusTip.value = hasFishKey.value
    ? '已使用内置 Fish Audio 示例音色'
    : '已加载示例音色；请先在 API Key 配置中填写 Fish Audio 密钥';
};

const loadEdgeVoices = async () => {
  statusTip.value = '正在加载 Edge 音色列表…';
  try {
    const data = await $fetch<{ voices: EdgeVoice[] }>('/api/edge-tts/voices');
    if (data?.voices?.length) {
      voices.value = sortEdgeVoices(onlyZhVoices(data.voices));
      ensureVoiceSelection(voices.value);
      statusTip.value = '';
      return;
    }
  } catch (e: any) {
    console.warn('Edge voices API failed, using fallback', e);
  }

  voices.value = getFallbackZhVoices();
  ensureVoiceSelection(voices.value);
  statusTip.value = '音色列表拉取失败，已使用内置中文音色（含晓晓）';
};

const loadVoices = async () => {
  if (provider.value === 'sambert') {
    await loadSambertVoices();
    return;
  }
  if (provider.value === 'breezeblue') {
    await loadBreezeBlueVoices();
    return;
  }
  if (provider.value === 'fishaudio') {
    await loadFishAudioVoices();
    return;
  }
  await loadEdgeVoices();
};

const onWaveResize = () => {
  resizeWaveCanvas();
  drawWaveFrame(playing.value && !paused.value);
};

onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 15000);
  window.addEventListener('resize', onResize);
  loadPrefs();
  prefsReady = true;
  persistPrefs();
  loadVoices();
  requestAnimationFrame(() => drawWaveFrame(false));
  window.addEventListener('resize', onWaveResize);
});

onUnmounted(() => {
  window.clearInterval(clockTimer);
  window.removeEventListener('resize', onResize);
  stopWaveLoop();
  window.removeEventListener('resize', onWaveResize);
  stop();
  lastAudioBlob.value = null;
  lastAudioMeta.value = null;
  try {
    mediaSource?.disconnect();
    analyserNode?.disconnect();
    gainNode?.disconnect();
    audioCtx?.close();
  } catch {
    /* ignore */
  }
  mediaSource = null;
  analyserNode = null;
  gainNode = null;
  audioCtx = null;
  freqData = null;
});
</script>

<style scoped>
/* ---------- 音色选择弹窗 ---------- */

.tts-voice-modal {
  display: flex;
  max-width: 46rem;
  max-height: 84vh;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--app-border-strong);
  border-radius: 1rem;
}

.tts-dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  flex-shrink: 0;
  padding: 1rem 1.15rem 0.85rem;
  border-bottom: 1px solid var(--app-border);
}

.tts-dialog-filters {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  gap: 0.7rem;
  padding: 0.8rem 1.15rem;
  border-bottom: 1px solid var(--app-border);
  background: color-mix(in oklab, var(--color-base-200) 45%, transparent);
}

.tts-dialog-search {
  position: relative;
  display: flex;
  align-items: center;
}

.tts-dialog-search__icon {
  position: absolute;
  left: 0.75rem;
  width: 0.9rem;
  height: 0.9rem;
  pointer-events: none;
  color: color-mix(in oklab, var(--color-base-content) 40%, transparent);
}

.tts-dialog-search__input {
  width: 100%;
  padding-left: 2.1rem;
  font-size: 0.85rem;
}

.tts-dialog-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0.9rem 1.15rem 1.25rem;
}

.tts-voice-group + .tts-voice-group {
  margin-top: 1.15rem;
}

.tts-voice-group__title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.4rem;
  padding: 0 0.15rem;
  font-size: 0.76rem;
  font-weight: 600;
  color: color-mix(in oklab, var(--color-base-content) 62%, transparent);
}

.tts-voice-group__name {
  letter-spacing: 0.02em;
}

.tts-voice-group__count {
  display: inline-flex;
  min-width: 1.2rem;
  justify-content: center;
  border-radius: 9999px;
  padding: 0 0.35rem;
  background: color-mix(in oklab, var(--color-base-content) 8%, transparent);
  font-size: 0.66rem;
  font-weight: 500;
  color: color-mix(in oklab, var(--color-base-content) 50%, transparent);
}

.tts-voice-list {
  border-radius: 0.7rem;
  border: 1px solid var(--app-border);
  overflow: hidden;
}

.tts-voice-row {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  padding: 0.55rem 0.7rem;
  background: color-mix(in oklab, var(--color-base-100) 55%, transparent);
}

.tts-voice-row + .tts-voice-row {
  border-top: 1px solid var(--app-border-muted);
}

.tts-voice-row__gender {
  flex-shrink: 0;
  width: 2.4rem;
  padding-top: 0.3rem;
  font-size: 0.68rem;
  font-weight: 500;
  color: color-mix(in oklab, var(--color-base-content) 42%, transparent);
}

.tts-voice-row__items {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.tts-voice-item {
  display: inline-flex;
  min-width: 0;
  max-width: 100%;
  align-items: center;
  gap: 0.4rem;
  border-radius: 0.5rem;
  border: 1px solid var(--app-border-strong);
  background: color-mix(in oklab, var(--color-base-100) 85%, transparent);
  padding-right: 0.15rem;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.tts-voice-item:hover {
  border-color: color-mix(in oklab, var(--color-primary) 45%, transparent);
}

.tts-voice-item--on {
  border-color: var(--color-primary);
  background: color-mix(in oklab, var(--color-primary) 15%, transparent);
}

.tts-voice-item__name {
  min-width: 0;
  padding: 0.3rem 0.15rem 0.3rem 0.55rem;
  font-size: 0.8rem;
  color: var(--color-base-content);
  white-space: nowrap;
}

.tts-voice-item--on .tts-voice-item__name {
  font-weight: 600;
  color: var(--color-primary);
}

.tts-voice-item__name:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.tts-voice-item__meta {
  max-width: 8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.68rem;
  color: color-mix(in oklab, var(--color-base-content) 42%, transparent);
}

.tts-voice-item__play {
  display: inline-flex;
  width: 1.6rem;
  height: 1.6rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.4rem;
  color: color-mix(in oklab, var(--color-base-content) 45%, transparent);
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.tts-voice-item__play svg {
  width: 0.7rem;
  height: 0.7rem;
}

.tts-voice-item__play:hover:not(:disabled) {
  background: color-mix(in oklab, var(--color-primary) 18%, transparent);
  color: var(--color-primary);
}

.tts-voice-item__play--on {
  background: color-mix(in oklab, var(--color-primary) 20%, transparent);
  color: var(--color-primary);
}

.tts-voice-item__play:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.tts-icon-btn {
  display: inline-flex;
  width: 1.85rem;
  height: 1.85rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  color: color-mix(in oklab, var(--color-base-content) 55%, transparent);
  font-size: 0.85rem;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.tts-icon-btn:hover {
  background: color-mix(in oklab, var(--color-base-content) 8%, transparent);
  color: var(--color-base-content);
}

.tts-voice-avatar {
  display: inline-flex;
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background: color-mix(in oklab, var(--color-primary) 16%, transparent);
  color: var(--color-primary);
}

/* ---------- 播放控件 ---------- */

.wave-panel {
  min-height: 3.25rem;
  cursor: pointer;
}
.wave-panel--busy {
  pointer-events: none;
}

.wave-canvas {
  width: 100%;
  height: 3rem;
}

.tts-textarea,
.tts-input {
  border-radius: 0.75rem;
  border: 1px solid var(--app-border-strong);
  background: color-mix(in oklab, var(--color-base-100) 88%, transparent);
  color: var(--color-base-content);
  padding: 0.75rem 1rem;
  outline: none;
  transition: border-color 0.15s ease;
}

.tts-input {
  padding: 0.55rem 0.85rem;
}

.tts-textarea:focus,
.tts-input:focus {
  border-color: color-mix(in oklab, var(--color-primary) 55%, transparent);
  box-shadow: 0 0 0 3px
    color-mix(in oklab, var(--color-primary) 22%, transparent);
}

.tts-textarea:disabled,
.tts-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ---------- API Key 弹窗 ---------- */

.tts-key-modal {
  display: flex;
  max-width: 34rem;
  max-height: 82vh;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--app-border-strong);
  border-radius: 1rem;
}

.tts-key-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.tts-key-card {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  border-radius: 0.8rem;
  border: 1px solid var(--app-border);
  background: color-mix(in oklab, var(--color-base-100) 72%, transparent);
  padding: 0.85rem 0.9rem;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.tts-key-card--active {
  border-color: color-mix(in oklab, var(--color-primary) 45%, transparent);
  background: color-mix(in oklab, var(--color-primary) 7%, var(--color-base-100));
}

.tts-key-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.tts-key-card__status {
  flex-shrink: 0;
  border-radius: 9999px;
  padding: 0.15rem 0.55rem;
  font-size: 0.66rem;
  line-height: 1.2;
  font-weight: 500;
}

.tts-key-card__status--ok {
  color: color-mix(in oklab, var(--color-success) 90%, var(--color-base-content));
  background: color-mix(in oklab, var(--color-success) 14%, transparent);
}

.tts-key-card__status--empty {
  color: color-mix(in oklab, var(--color-base-content) 48%, transparent);
  background: color-mix(in oklab, var(--color-base-content) 8%, transparent);
}

.tts-key-card__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}

/* ---------- 草稿弹窗 ---------- */

.tts-draft-modal {
  display: flex;
  max-width: 32rem;
  max-height: 78vh;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--app-border-strong);
  border-radius: 1rem;
}

.tts-draft-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.tts-draft-item {
  display: flex;
  align-items: stretch;
  gap: 0.15rem;
  border-radius: 0.7rem;
  border: 1px solid var(--app-border);
  background: color-mix(in oklab, var(--color-base-100) 70%, transparent);
  overflow: hidden;
  transition: border-color 0.15s ease;
}

.tts-draft-item:hover {
  border-color: color-mix(in oklab, var(--color-primary) 40%, transparent);
}

.tts-draft-item__body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.55rem 0.7rem;
  text-align: left;
  transition: background-color 0.15s ease;
}

.tts-draft-item__body:hover:not(:disabled) {
  background: color-mix(in oklab, var(--color-primary) 8%, transparent);
}

.tts-draft-item__body:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.tts-draft-item__text {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: 0.8rem;
  color: var(--color-base-content);
  white-space: normal;
}

.tts-draft-item__meta {
  font-size: 0.66rem;
  color: color-mix(in oklab, var(--color-base-content) 42%, transparent);
}

.tts-draft-item__remove {
  display: inline-flex;
  width: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  color: color-mix(in oklab, var(--color-base-content) 40%, transparent);
  font-size: 0.75rem;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.tts-draft-item__remove:hover {
  background: color-mix(in oklab, var(--color-error) 12%, transparent);
  color: var(--color-error);
}

.tts-badge {
  display: inline-flex;
  max-width: 100%;
  align-items: center;
  border-radius: 9999px;
  padding: 0.125rem 0.625rem;
  font-size: 0.75rem;
  line-height: 1.25rem;
  font-weight: 400;
}

.tts-badge--primary {
  background: var(--color-primary);
  color: var(--color-primary-content);
}

.tts-badge--muted {
  background: color-mix(in oklab, var(--color-base-content) 8%, transparent);
  color: color-mix(in oklab, var(--color-base-content) 55%, transparent);
}

.tts-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 1px solid transparent;
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 400;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.tts-chip:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.tts-chip--active {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-primary-content);
}

.tts-chip--ghost {
  border-color: var(--app-border-strong);
  background: transparent;
  color: var(--color-base-content);
}

.tts-chip--ghost:hover:not(:disabled) {
  background: color-mix(in oklab, var(--color-base-content) 6%, transparent);
}

.tts-range {
  -webkit-appearance: none;
  appearance: none;
  width: auto;
  height: 0.375rem;
  border-radius: 9999px;
  background: color-mix(in oklab, var(--color-base-content) 14%, transparent);
  accent-color: var(--color-primary);
  outline: none;
  cursor: pointer;
}

.tts-range::-webkit-slider-runnable-track {
  height: 0.375rem;
  border-radius: 9999px;
  background: color-mix(in oklab, var(--color-base-content) 14%, transparent);
}

.tts-range:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tts-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 1rem;
  height: 1rem;
  margin-top: -0.3125rem;
  border-radius: 9999px;
  background: var(--color-primary);
  border: 2px solid
    color-mix(in oklab, var(--color-primary) 35%, white);
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.25);
}

.tts-range::-moz-range-thumb {
  width: 1rem;
  height: 1rem;
  border-radius: 9999px;
  background: var(--color-primary);
  border: 2px solid
    color-mix(in oklab, var(--color-primary) 35%, white);
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.25);
  margin-top: 0;
}

.tts-range::-moz-range-track {
  height: 0.375rem;
  border-radius: 9999px;
  background: color-mix(in oklab, var(--color-base-content) 14%, transparent);
}

.tts-btn-success {
  border-radius: 0.75rem;
  border: 0;
  background: var(--color-success);
  color: var(--color-success-content, #fff);
  padding: 0.625rem 1rem;
  font-size: 0.875rem;
  font-weight: 600;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.2);
  transition: filter 0.15s ease, opacity 0.15s ease;
}

.tts-btn-success:hover:not(:disabled) {
  filter: brightness(1.06);
}

.tts-btn-success:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.tts-spinner {
  display: inline-block;
  border-style: solid;
  border-color: currentColor;
  border-right-color: transparent;
  border-radius: 9999px;
  animation: tts-spin 0.65s linear infinite;
}

.tts-spinner--xs {
  width: 0.75rem;
  height: 0.75rem;
  border-width: 2px;
}

.tts-spinner--sm {
  width: 1rem;
  height: 1rem;
  border-width: 2px;
}

@keyframes tts-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ---------- 错误气泡（fixed + popover top layer） ---------- */
.tts-toast {
  position: fixed;
  inset: auto;
  left: 50%;
  bottom: 1.5rem;
  transform: translateX(-50%);
  margin: 0;
  z-index: 9999;
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  width: max-content;
  max-width: min(92vw, 32rem);
  padding: 0.75rem 0.9rem;
  border: 1px solid color-mix(in oklab, var(--color-error) 35%, transparent);
  border-radius: 0.75rem;
  background: var(--color-base-100);
  color: var(--color-error);
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.18);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.tts-toast__icon {
  width: 1.1rem;
  height: 1.1rem;
  flex-shrink: 0;
  margin-top: 0.1rem;
}

.tts-toast__text {
  flex: 1;
  min-width: 0;
  word-break: break-word;
}

.tts-toast__close {
  flex-shrink: 0;
  padding: 0 0.1rem;
  border: 0;
  background: transparent;
  color: inherit;
  opacity: 0.7;
  line-height: 1;
  cursor: pointer;
}

.tts-toast__close:hover {
  opacity: 1;
}

.tts-toast-enter-active,
.tts-toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.tts-toast-enter-from,
.tts-toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(8px);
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
.mac-home .tts-content {
  --color-base-content: var(--mac-text);
  --color-base-100: #1a1a22;
  --color-base-200: #24242e;
  --color-base-300: #2e2e3a;
  --color-primary: var(--mac-accent);
  --color-primary-content: #ffffff;
  --color-success: #30d158;
  --color-success-content: #ffffff;
  --app-border: var(--mac-hairline);
  --app-border-strong: var(--mac-border);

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

.mac-home .tts-content > * {
  flex: none;
}

.mac-home .tts-content::-webkit-scrollbar {
  width: 9px;
}

.mac-home .tts-content::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in oklab, var(--mac-text) 24%, transparent);
  background-clip: padding-box;
}

:global(html[data-theme='light'] .mac-home) .tts-content {
  --color-base-100: #ffffff;
  --color-base-200: #f4f4f7;
  --color-base-300: #e8e8ee;
}

.mac-home .tts-head {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 4px;
}

.mac-home .tts-title {
  margin: 0;
  color: var(--mac-text);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.mac-home .tts-subtitle {
  margin: 0;
  color: var(--mac-text-dim);
  font-size: 12px;
}

.mac-home .tts-content .tool-panel {
  border: 1px solid var(--mac-hairline);
  border-radius: 12px;
  background: var(--mac-panel);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
}

.mac-home .tts-content :deep(.tts-chip) {
  border-radius: 7px;
  border-color: var(--mac-border);
  background: var(--mac-hover);
  color: var(--mac-text);
  font-size: 12px;
  font-weight: 500;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease,
    transform 0.1s ease;
}

.mac-home .tts-content :deep(.tts-chip:active:not(:disabled)) {
  transform: scale(0.97);
}

.mac-home .tts-content :deep(.tts-chip--active) {
  border-color: transparent;
  background: var(--mac-accent);
  color: #fff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24);
}

.mac-home .tts-content :deep(.tts-chip--ghost) {
  border-color: var(--mac-border);
  background: var(--mac-hover);
  color: var(--mac-text);
}

.mac-home .tts-content :deep(.tts-chip--ghost:hover:not(:disabled)) {
  background: var(--mac-hover-strong);
}

.mac-home .tts-content :deep(.tts-textarea),
.mac-home .tts-content :deep(.tts-input) {
  border: 1px solid var(--mac-hairline);
  border-radius: 9px;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
  font-size: 13px;
  line-height: 1.6;
  box-shadow: none;
}

.mac-home .tts-content :deep(.tts-textarea:focus),
.mac-home .tts-content :deep(.tts-input:focus) {
  border-color: color-mix(in oklab, var(--mac-accent) 70%, transparent);
  background: var(--mac-editor-bg);
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--mac-accent) 22%, transparent);
}

.mac-home .tts-content :deep(.wave-panel) {
  border: 1px solid var(--mac-hairline);
  border-radius: 10px;
  background: var(--mac-hover);
}

.mac-home .tts-content :deep(.wave-panel:hover:not(:disabled)) {
  border-color: color-mix(in oklab, var(--mac-accent) 45%, transparent);
  background: var(--mac-hover-strong);
}

.mac-home .tts-content :deep(.tts-btn-success) {
  height: 30px;
  padding: 0 12px;
  border-radius: 7px;
  background: #30d158;
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.26),
    0 1px 3px rgba(0, 0, 0, 0.24);
}

.mac-home .tts-content :deep(.tts-voice-avatar) {
  background: color-mix(in oklab, var(--mac-accent) 18%, transparent);
  color: var(--mac-accent);
}

.mac-home .tts-content :deep(.tts-range) {
  accent-color: var(--mac-accent);
}

.mac-home .tts-content :deep(.text-error) {
  color: var(--mac-danger) !important;
}

/* 弹窗（API Key / 音色 / 草稿） */
.mac-home .tts-content :deep(.tts-key-modal),
.mac-home .tts-content :deep(.tts-draft-modal),
.mac-home .tts-content :deep(.tts-voice-modal) {
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 14px;
  background: rgba(30, 30, 38, 0.96);
  color: #fff;
  -webkit-backdrop-filter: blur(30px) saturate(160%);
  backdrop-filter: blur(30px) saturate(160%);
  box-shadow: 0 30px 70px -24px rgba(0, 0, 0, 0.6);
}

:global(html[data-theme='light'] .mac-home) .tts-content :deep(.tts-key-modal),
:global(html[data-theme='light'] .mac-home) .tts-content :deep(.tts-draft-modal),
:global(html[data-theme='light'] .mac-home) .tts-content :deep(.tts-voice-modal) {
  border-color: rgba(0, 0, 0, 0.1);
  background: rgba(250, 250, 252, 0.97);
  color: #1d1d1f;
}

.mac-home .tts-content :deep(.tts-dialog-head) {
  border-bottom-color: var(--mac-hairline);
}

.mac-home .tts-content :deep(.tts-dialog-filters) {
  border-bottom-color: var(--mac-hairline);
  background: var(--mac-hover);
}

.mac-home .tts-content :deep(.tts-dialog-search__input) {
  border: 1px solid var(--mac-hairline);
  border-radius: 8px;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
}

.mac-home .tts-content :deep(.tts-voice-row) {
  border-radius: 10px;
  background: var(--mac-hover);
}

.mac-home .tts-content :deep(.tts-voice-item) {
  border: 1px solid var(--mac-hairline);
  border-radius: 8px;
  background: var(--mac-editor-bg);
  color: var(--mac-text);
}

.mac-home .tts-content :deep(.tts-voice-item:hover) {
  border-color: color-mix(in oklab, var(--mac-accent) 45%, transparent);
}

.mac-home .tts-content :deep(.tts-voice-item--on) {
  border-color: var(--mac-accent);
  background: color-mix(in oklab, var(--mac-accent) 16%, transparent);
}

.mac-home .tts-content :deep(.tts-key-card) {
  border-radius: 10px;
  background: var(--mac-hover);
}

.mac-home .tts-content :deep(.tts-key-card--active) {
  border-color: var(--mac-accent);
  background: color-mix(in oklab, var(--mac-accent) 12%, transparent);
}

.mac-home .tts-content :deep(.tts-draft-item) {
  border-radius: 10px;
  background: var(--mac-hover);
}

.mac-home .tts-content :deep(.tts-draft-item:hover) {
  background: var(--mac-hover-strong);
}

.mac-home .tts-content :deep(.tts-badge) {
  border-radius: 999px;
}

.mac-home .tts-content :deep(.tts-toast) {
  border: 1px solid var(--mac-border);
  border-radius: 10px;
  background: rgba(30, 30, 38, 0.96);
  color: #fff;
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  backdrop-filter: blur(24px) saturate(160%);
  box-shadow: 0 18px 44px -16px rgba(0, 0, 0, 0.6);
}

:global(html[data-theme='light'] .mac-home) .tts-content :deep(.tts-toast) {
  background: rgba(250, 250, 252, 0.97);
  color: #1d1d1f;
}

.mac-home .tts-content :deep(.tts-icon-btn) {
  border-radius: 7px;
  color: var(--mac-text);
}

.mac-home .tts-content :deep(.tts-icon-btn:hover) {
  background: var(--mac-hover-strong);
}

/* 第三方跳转卡片 */
.mac-home .tts-content :deep(a.block) {
  border-radius: 9px;
  border-color: var(--mac-hairline);
  background: var(--mac-hover);
  color: var(--mac-text);
  transition:
    background 0.15s ease,
    border-color 0.15s ease;
}

.mac-home .tts-content :deep(a.block:hover) {
  border-color: color-mix(in oklab, var(--mac-accent) 40%, transparent);
  background: var(--mac-hover-strong);
}
</style>
