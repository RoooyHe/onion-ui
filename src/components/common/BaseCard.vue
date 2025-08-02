<template>
  <el-card class="base-card" :class="{ 'hover-effect': hoverEffect }">
    <template #header v-if="$slots.header">
      <div class="card-header">
        <slot name="header" />
      </div>
    </template>
    <div class="card-content">
      <slot />
    </div>
  </el-card>
</template>

<script setup>
defineProps({
  hoverEffect: {
    type: Boolean,
    default: false
  }
})
</script>

<!-- 样式已移至全局组件样式文件 components.scss -->
