<script setup lang="ts">
import { getHomeToolIconSvg } from '~/utils/homeToolIcons';

const props = withDefaults(
  defineProps<{
    /** 工具路由路径 */
    path?: string;
    /** 图标盒尺寸（Tailwind 类） */
    box?: string;
  }>(),
  {
    path: '',
    box: 'w-9 h-9',
  },
);

const svg = computed(() => getHomeToolIconSvg(props.path));
</script>

<template>
  <span
    class="home-tool-icon inline-flex shrink-0 items-center justify-center"
    :class="box"
    v-html="svg"
    aria-hidden="true"
  />
</template>

<style scoped>
.home-tool-icon {
  line-height: 0;
  user-select: none;
  pointer-events: none;
  transition:
    transform 0.34s cubic-bezier(0.22, 0.8, 0.24, 1),
    filter 0.25s ease;
}

.home-tool-icon :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
  overflow: visible;
}

@media (prefers-reduced-motion: reduce) {
  .home-tool-icon {
    transition: none;
  }
}
</style>
