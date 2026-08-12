<script setup lang="ts">
defineProps<{ current: number }>()
const chapterNames = ['消息抵达', '秒回宇宙', '总在附近', '偏航', '说出口', '只争朝夕']
</script>
<template><div class="progress-dots" role="progressbar" :aria-valuenow="current" aria-valuemin="1" aria-valuemax="6" :aria-label="`第 ${current} 章：${chapterNames[current - 1]}`"><i v-for="index in 6" :key="index" :class="{ active: index <= current, current: index === current }"></i></div></template>
