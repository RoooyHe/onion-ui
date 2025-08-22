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

<style scoped lang="scss">
.footer-container {
  width: 100%;
  height: 100%;

  .footer-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    height: 100%;

    .copyright,
    .version {
      color: #909399;
      font-size: 12px;
    }

    .version {
      margin-left: 20px;
    }
  }
}
</style>
