<template>
  <button class="v-button">
    <slot></slot>
  </button>
</template>

<style scoped>
@reference "@/assets/main.css";

.v-button {
  @apply text-base font-semibold hover:text-white py-1 px-4 rounded-2xl;
}
</style>
