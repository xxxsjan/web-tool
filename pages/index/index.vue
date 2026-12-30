<template>
  <div
    class="lock-screen"
    :class="{ 'lock-screen--unlocked': unlocking }"
    role="button"
    tabindex="0"
    aria-label="点击或按任意键解锁，进入工具桌面"
    @click="unlock"
  >
    <div class="wallpaper" aria-hidden="true" />

    <header class="lock-clock">
      <p class="lock-date">{{ dateText }}</p>
      <p class="lock-time">{{ timeText }}</p>
    </header>

    <footer class="lock-user">
      <span class="lock-avatar" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="8.2" r="3.6" />
          <path d="M4.8 19.4a7.4 7.4 0 0 1 14.4 0" />
        </svg>
      </span>
      <span class="lock-name">Tool</span>
      <span class="lock-hint">
        <svg
          class="lock-hint__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M6 14.5l6-6 6 6" />
        </svg>
        点击或按任意键解锁
      </span>
      <span v-if="deployedLabel" class="lock-meta" title="本次构建写入的部署时间">
        最后更新 {{ deployedLabel }}
      </span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'nuxt/app';

const UNLOCKED_KEY = 'web-tool-unlocked';
const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

const router = useRouter();

function hasUnlocked() {
  try {
    return sessionStorage.getItem(UNLOCKED_KEY) === '1';
  } catch {
    return false;
  }
}

// 本次会话已解锁过，直接回桌面，避免反复锁屏
if (import.meta.client && hasUnlocked()) {
  await navigateTo('/home', { replace: true });
}

const now = ref(new Date());
const unlocking = ref(false);

const pad = (n: number) => String(n).padStart(2, '0');

const timeText = computed(
  () => `${pad(now.value.getHours())}:${pad(now.value.getMinutes())}`
);
const dateText = computed(
  () =>
    `${now.value.getMonth() + 1}月${now.value.getDate()}日 ${WEEKDAYS[now.value.getDay()]}`
);

const runtimeConfig = useRuntimeConfig();
const deployedLabel = computed(() => {
  const raw = String(runtimeConfig.public.deployedAt || '');
  if (!raw) return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
});

let clockTimer: number | undefined;
let unlockTimer: number | undefined;

function unlock() {
  if (unlocking.value) return;
  unlocking.value = true;
  try {
    sessionStorage.setItem(UNLOCKED_KEY, '1');
  } catch {
    // 隐私模式下 sessionStorage 不可用时忽略
  }
  unlockTimer = window.setTimeout(() => router.push('/home'), 420);
}

function onKeydown(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  unlock();
}

onMounted(() => {
  if (hasUnlocked()) return;
  now.value = new Date();
  clockTimer = window.setInterval(() => {
    now.value = new Date();
  }, 1000);
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  if (clockTimer) window.clearInterval(clockTimer);
  if (unlockTimer) window.clearTimeout(unlockTimer);
  window.removeEventListener('keydown', onKeydown);
});

definePageMeta({
  title: 'Tool',
  layout: false,
});
</script>

<style scoped>
.lock-screen {
  --lock-text: #ffffff;
  --lock-dim: rgba(255, 255, 255, 0.62);
  --lock-faint: rgba(255, 255, 255, 0.4);
  --lock-border: rgba(255, 255, 255, 0.16);
  --lock-glass: rgba(255, 255, 255, 0.1);
  --lock-shadow: rgba(0, 0, 0, 0.5);
  --lock-font: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;

  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  padding: clamp(5.5rem, 15vh, 9.5rem) 1.5rem clamp(2.5rem, 8vh, 5rem);
  overflow: hidden;
  isolation: isolate;
  color: var(--lock-text);
  font-family: var(--lock-font);
  -webkit-font-smoothing: antialiased;
  user-select: none;
  cursor: pointer;
  outline: none;
  transition:
    opacity 0.42s ease,
    transform 0.42s cubic-bezier(0.4, 0, 0.2, 1),
    filter 0.42s ease;
}

.lock-screen:focus-visible {
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.4);
}

:global(html[data-theme='light'] .lock-screen) {
  --lock-text: #1d1d1f;
  --lock-dim: rgba(29, 29, 31, 0.62);
  --lock-faint: rgba(29, 29, 31, 0.4);
  --lock-border: rgba(0, 0, 0, 0.1);
  --lock-glass: rgba(255, 255, 255, 0.5);
  --lock-shadow: rgba(15, 23, 42, 0.22);
}

:global(html[data-theme='light'] .lock-screen:focus-visible) {
  box-shadow: inset 0 0 0 2px rgba(29, 29, 31, 0.4);
}

/* ———————————— 壁纸（与桌面保持一致） ———————————— */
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

:global(html[data-theme='light'] .lock-screen .wallpaper) {
  background:
    radial-gradient(70% 90% at 12% 18%, #bfdbfe 0%, transparent 60%),
    radial-gradient(60% 80% at 88% 10%, #e9d5ff 0%, transparent 60%),
    radial-gradient(75% 80% at 78% 92%, #fbcfe8 0%, transparent 62%),
    radial-gradient(70% 80% at 18% 95%, #a5f3fc 0%, transparent 62%),
    linear-gradient(150deg, #eef4ff 0%, #f5f0ff 50%, #eef8ff 100%);
}

:global(html[data-theme='light'] .lock-screen .wallpaper::after) {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.3),
    transparent 30%,
    transparent 74%,
    rgba(255, 255, 255, 0.36)
  );
}

/* ———————————— 时钟 ———————————— */
.lock-clock {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(0.35rem, 1vw, 0.75rem);
  text-align: center;
  text-shadow: 0 2px 24px var(--lock-shadow);
  animation: lock-in 0.7s ease both;
}

.lock-date {
  margin: 0;
  font-size: clamp(1.05rem, 2.4vw, 1.5rem);
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--lock-dim);
}

.lock-time {
  margin: 0;
  font-size: clamp(4.75rem, 15vw, 9.5rem);
  font-weight: 600;
  line-height: 0.95;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

/* ———————————— 用户与解锁提示 ———————————— */
.lock-user {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(0.6rem, 1.5vh, 0.9rem);
  text-align: center;
  animation: lock-in 0.7s 0.08s ease both;
}

.lock-avatar {
  display: grid;
  place-items: center;
  width: clamp(58px, 6.5vw, 76px);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 1px solid var(--lock-border);
  background: var(--lock-glass);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  backdrop-filter: blur(18px) saturate(160%);
  box-shadow:
    0 16px 36px -18px var(--lock-shadow),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  color: var(--lock-text);
  transition:
    transform 0.25s ease,
    border-color 0.25s ease;
}

.lock-avatar svg {
  width: 52%;
  height: 52%;
  opacity: 0.92;
}

.lock-screen:hover .lock-avatar {
  transform: scale(1.04);
  border-color: var(--lock-faint);
}

.lock-name {
  font-size: clamp(0.95rem, 1.6vw, 1.05rem);
  font-weight: 600;
  letter-spacing: 0.02em;
}

.lock-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: clamp(0.78rem, 1.2vw, 0.88rem);
  letter-spacing: 0.05em;
  color: var(--lock-dim);
}

.lock-hint__icon {
  width: 14px;
  height: 14px;
  animation: lock-float 1.8s ease-in-out infinite;
}

.lock-meta {
  margin-top: 0.25rem;
  font-size: clamp(0.68rem, 1vw, 0.76rem);
  letter-spacing: 0.08em;
  color: var(--lock-faint);
  font-variant-numeric: tabular-nums;
}

/* ———————————— 解锁动效 ———————————— */
.lock-screen--unlocked {
  opacity: 0;
  transform: translateY(-18px) scale(1.03);
  filter: blur(12px);
  pointer-events: none;
}

@keyframes lock-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes lock-float {
  0%,
  100% {
    transform: translateY(2px);
    opacity: 0.5;
  }

  50% {
    transform: translateY(-2px);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .lock-screen,
  .lock-clock,
  .lock-user,
  .lock-hint__icon {
    animation: none;
    transition: none;
  }
}
</style>
