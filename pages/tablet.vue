<script setup lang="ts">
definePageMeta({
  layout: false,
});

// 旧预览地址，统一跳转到默认首页
await navigateTo('/home', { replace: true, redirectCode: 302 });
</script>

<template>
  <div />
</template>
