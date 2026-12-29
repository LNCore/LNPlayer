<script setup>
defineProps({
  size: { type: Number, default: 20 },
  variant: { type: String, default: 'light' }
})
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 32 32"
    :class="['ln-brand-mark', `ln-brand-mark--${variant}`]"
    role="img"
    aria-label="LNPlayer"
    focusable="false"
  >
    <path
      d="M4 5h4v16h7v4H4z"
      fill="currentColor"
    />
    <path
      d="M15 5h4l5 12V5h4v20h-4l-5-12v12h-4z"
      fill="currentColor"
    />
  </svg>
</template>

<style scoped>
.ln-brand-mark { display:block; flex:none; overflow:visible }
.ln-brand-mark--light { color:#fff }
.ln-brand-mark--dark { color:#202228 }
.ln-brand-mark--brand { color:#D52B3A }
</style>
