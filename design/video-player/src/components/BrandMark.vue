<script setup>
defineProps({ size: { type: Number, default: 16 } })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.1"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M5.5 4.5v15h5.2" />
    <path d="M13 19.5V4.5l5.5 15V4.5" />
  </svg>
</template>
