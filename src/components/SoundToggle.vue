<script setup lang="ts">
defineProps<{ muted: boolean }>()
const emit = defineEmits<{ toggle: [] }>()
</script>
<template><button class="sound-toggle" :aria-label="muted ? '开启声音' : '关闭声音'" @click="emit('toggle')">{{ muted ? '♪×' : '♪' }}</button></template>
