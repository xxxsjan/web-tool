import { computed, onMounted } from 'vue';
import { useToolNav, type ToolNavItem } from '~/composables/useToolNav';
import { loadToolUsage, useToolUsage } from '~/composables/useToolUsage';

const DOCK_SIZE = 5;

/** 还没有使用记录时，Dock 的默认占位工具 */
const DEFAULT_DOCK_PATHS = [
  '/text-editor',
  '/svg-preview',
  '/text-to-speech',
  '/image-matting',
  '/pintu',
];

const DOCK_NAMES: Record<string, string> = {
  '/text-editor': '文本编辑',
  '/svg-preview': 'SVG 预览',
  '/text-to-speech': '文本转语音',
  '/image-matting': '在线抠图',
  '/pintu': '拼图工坊',
  '/whiteboard': 'Excalidraw',
  '/qr-reader': '二维码识别',
  '/dy-url': '抖音转链',
  '/dy-emoji': '抖音 Emoji',
  '/dy-download': '无水印下载',
  '/image-convert': '图片转换',
  '/cut-image': '图片去黑边',
  '/gptsovits': 'GPT-SoVITS',
  '/to-audio': '视频转音频',
  '/github-image-host': 'Git 图床',
  '/ikun-keyboard': 'IKUN 键盘',
};

/**
 * 底部 Dock 快捷工具：
 * 按累计使用次数从多到少排序，次数相同按最近使用时间排序；
 * 使用记录不足 5 个时，用默认工具补齐。
 */
export function useDockTools() {
  const { toolList, goTool } = useToolNav();
  const usage = useToolUsage();

  // 等页面水合完成后再读 localStorage，避免 SSR 与客户端顺序不一致
  onMounted(() => {
    loadToolUsage();
  });

  const dockTools = computed<ToolNavItem[]>(() => {
    const map = usage.value;

    const used = toolList.value
      .filter(item => (map[item.path]?.count ?? 0) > 0)
      .sort((a, b) => {
        const ua = map[a.path];
        const ub = map[b.path];
        if (ub.count !== ua.count) return ub.count - ua.count;
        return ub.last - ua.last;
      });

    const defaults = DEFAULT_DOCK_PATHS
      .map(path => toolList.value.find(item => item.path === path))
      .filter((item): item is ToolNavItem => Boolean(item));

    const result: ToolNavItem[] = [];
    const seen = new Set<string>();
    for (const item of [...used, ...defaults]) {
      if (seen.has(item.path)) continue;
      seen.add(item.path);
      result.push(item);
      if (result.length >= DOCK_SIZE) break;
    }
    return result;
  });

  const nameOf = (item: ToolNavItem) => DOCK_NAMES[item.path] ?? item.label;

  return { dockTools, nameOf, goTool };
}
