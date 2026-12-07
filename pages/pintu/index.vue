<template>
  <div class="pintu-redirect">
    <div class="spinner" />
    <p>正在打开拼图工坊…</p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  title: '拼图工坊',
  tool: true,
  group: '媒体类',
  icon: 'puzzle',
});
// 参考项目 https://github.com/xiyunyun/pintu-workshop 
// 自动跳到独立静态页（原项目为原生 HTML，不适合嵌套进 Nuxt layout）
onMounted(() => {
  window.location.replace('/pintu/index.html');
});
</script>

<style scoped>
.pintu-redirect {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 120px 24px;
  text-align: center;
  color: color-mix(in oklab, var(--color-base-content) 60%, transparent);
  font-size: 13px;
}
.spinner {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-top-color: transparent;
  animation: pintu-spin 0.9s linear infinite;
  opacity: 0.6;
}
@keyframes pintu-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
