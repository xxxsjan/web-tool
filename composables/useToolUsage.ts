import { ref } from 'vue';

export type ToolUsageEntry = {
  count: number;
  last: number;
};

type ToolUsageMap = Record<string, ToolUsageEntry>;

const USAGE_KEY = 'tool-usage-v1';

const usage = ref<ToolUsageMap>({});
let loaded = false;

/** 从 localStorage 读取使用记录（仅客户端执行） */
export function loadToolUsage() {
  if (loaded || !import.meta.client) return;
  loaded = true;
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      usage.value = parsed as ToolUsageMap;
    }
  } catch {
    usage.value = {};
  }
}

/** 记录一次工具打开：次数 +1，并更新时间 */
export function recordToolUsage(path: string) {
  if (!import.meta.client) return;
  loadToolUsage();
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const prev = usage.value[normalized];
  usage.value = {
    ...usage.value,
    [normalized]: {
      count: (prev?.count ?? 0) + 1,
      last: Date.now(),
    },
  };
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify(usage.value));
  } catch {
    // 存储不可用（隐私模式等）时忽略
  }
}

export function useToolUsage() {
  return usage;
}
