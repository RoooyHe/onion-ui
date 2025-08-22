<template>
  <el-sub-menu
      v-if="item.children && item.children.length"
      :index="item.path || ('menu-' + item.id)"
  >
    <template #title>
      <el-icon v-if="item.icon">
        <component :is="item.icon" />
      </el-icon>
      <span>{{ item.permName }}</span>
    </template>
    <MenuItem v-for="child in item.children" :key="child.id" :item="child" />
  </el-sub-menu>
  <el-menu-item
      v-else-if="item.path"
      :index="item.path"
  >
    <el-icon v-if="item.icon">
      <component :is="item.icon" />
    </el-icon>
    <span>{{ item.permName }}</span>
  </el-menu-item>
  <el-menu-item
      v-else
      :index="'menu-' + item.id"
      disabled
  >
    <el-icon v-if="item.icon">
      <component :is="item.icon" />
    </el-icon>
    <span>{{ item.permName }}</span>
  </el-menu-item>
</template>

<script setup lang="ts">
import { defineProps, defineAsyncComponent } from 'vue'

// 先定义props，避免循环引用问题
const { item } = defineProps({
  item: {
    type: Object,
    required: true
  }
})

// 组件自引用需要在defineProps之后
const MenuItem = defineAsyncComponent(() => import('./MenuItem.vue'))
</script>
