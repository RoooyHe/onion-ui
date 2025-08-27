<!-- src/components/Footer.vue -->
<template>
  <div class="footer-container">
    <div class="footer-content">
      <span class="copyright">
        Copyright © {{ currentYear }} 麦进数据
      </span>
      <span class="version">
        v{{ appVersion }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const currentYear = ref(new Date().getFullYear())
const appVersion = ref(import.meta.env.VITE_APP_VERSION || '1.0.0')
</script>

