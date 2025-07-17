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

<style scoped>
.base-card {
  margin-bottom: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.base-card.hover-effect:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-content {
  padding: 8px 0;
}
</style> 