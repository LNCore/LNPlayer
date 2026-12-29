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
      d="M7 5.5h5v15h7v5H7z"
      fill="currentColor"
    />
    <path
      d="M16 5.5h4.6L25 17.2V5.5h5v21h-4.6L21 14.8v11.7h-5z"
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
