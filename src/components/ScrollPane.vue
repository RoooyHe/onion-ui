<!-- src/components/ScrollPane.vue -->
<template>
  <div class="scroll-container" ref="scrollContainer">
    <div class="scroll-wrapper" ref="scrollWrapper" :style="{ transform: `translateX(${left}px)` }">
      <slot/>
    </div>
  </div>
</template>

<script setup lang="ts">
import {onMounted, onUnmounted, ref} from 'vue'

const scrollContainer = ref<HTMLDivElement | null>(null)
const scrollWrapper = ref<HTMLDivElement | null>(null)
const left = ref(0)

/**
 * 滚动到目标位置
 */
const moveToTarget = (target: HTMLElement | null): void => {
  if (!target || !scrollContainer.value || !scrollWrapper.value) return

  const containerWidth = scrollContainer.value.offsetWidth
  const targetLeft = target.offsetLeft
  const targetWidth = target.offsetWidth

  if (targetLeft < -left.value) {
    // 标签在可视区域左侧
    left.value = -targetLeft + 15
  } else if (targetLeft + targetWidth >= -left.value + containerWidth) {
    // 标签在可视区域右侧
    left.value = -(targetLeft - (containerWidth - targetWidth) + 15)
  }
}

/**
 * 处理鼠标滚轮事件
 */
const handleWheel = (e: WheelEvent): void => {
  if (!scrollWrapper.value) return

  const eventDelta = e.deltaX || e.deltaY
  const maxLeft = scrollWrapper.value.scrollWidth - scrollContainer.value!.offsetWidth
  const newLeft = left.value - eventDelta

  if (newLeft > 0) {
    left.value = 0
  } else if (-newLeft > maxLeft) {
    left.value = -maxLeft
  } else {
    left.value = newLeft
  }
}

onMounted(() => {
  if (scrollContainer.value) {
    scrollContainer.value.addEventListener('wheel', handleWheel, {passive: false})
  }
})

onUnmounted(() => {
  if (scrollContainer.value) {
    scrollContainer.value.removeEventListener('wheel', handleWheel)
  }
})

defineExpose({
  moveToTarget
})
</script>

<style scoped lang="scss">
.scroll-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  white-space: nowrap;
  position: relative;

  .scroll-wrapper {
    position: absolute;
    transition: transform 0.3s ease;
    display: inline-block;
  }
}
</style>
