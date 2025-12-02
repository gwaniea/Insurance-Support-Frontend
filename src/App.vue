<script setup lang="ts">
import { RouterView } from 'vue-router'
import { Toaster } from 'vue-sonner'
import VNavbar from './components/layout/VNavbar.vue'
</script>

<template>
  <Toaster
    position="top-center"
    richColors
    :expand="true"
    :duration="2700"
    closeButton
    class="z-[9999] pt-20 !pointer-events-none"
  />

  <VNavbar />
  <RouterView />
</template>
