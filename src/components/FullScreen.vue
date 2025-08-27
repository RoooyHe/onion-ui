<!-- src/components/FullScreen.vue -->
<template>
  <div class="fullscreen-container">
    <el-tooltip
      :content="isFullscreen ? '退出全屏' : '全屏'"
      placement="bottom"
    >
      <el-button
        :icon="isFullscreen ? 'FullScreen' : 'FullScreen'"
        circle
        @click="toggleFullscreen"
        class="fullscreen-btn"
      />
    </el-tooltip>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import screenfull from 'screenfull'

const isFullscreen = ref(false)

const toggleFullscreen = () => {
  if (!screenfull.isEnabled) {
    console.warn('浏览器不支持全屏')
    return
  }

  screenfull.toggle()
}

const handleFullscreenChange = () => {
  isFullscreen.value = screenfull.isFullscreen
}

onMounted(() => {
  if (screenfull.isEnabled) {
    screenfull.on('change', handleFullscreenChange)
  }
})

onUnmounted(() => {
  if (screenfull.isEnabled) {
    screenfull.off('change', handleFullscreenChange)
  }
})
</script>
