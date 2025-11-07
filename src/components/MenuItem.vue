<template>
  <!-- ========================================
       PARENT MENU ITEM (has children)
       Rendered as: el-sub-menu (expandable/collapsible container)
       ======================================== -->
  <el-sub-menu
    v-if="item.children && item.children.length"
    :index="item.path || 'menu-' + item.id"
    class="menu-item-parent"
  >
    <!-- Parent menu title -->
    <template #title>
      <el-icon v-if="item.icon" class="menu-icon parent-icon">
        <component :is="item.icon" />
      </el-icon>
      <span class="menu-label parent-label">{{ item.permName }}</span>
    </template>

    <!-- RECURSIVE CHILDREN RENDERING -->
    <MenuItem
      v-for="child in item.children"
      :key="child.id"
      :item="child"
      :level="(level || 0) + 1"
      class="menu-item-child"
    />
  </el-sub-menu>

  <!-- ========================================
       LEAF MENU ITEM (no children, has path)
       Rendered as: el-menu-item (clickable/navigable)
       ======================================== -->
  <el-menu-item
    v-else-if="item.path"
    :index="item.path"
    class="menu-item-leaf"
    :class="`level-${level || 0}`"
  >
    <!-- 左侧指示器 -->
    <div class="menu-item-indicator"></div>

    <!-- Leaf menu icon -->
    <el-icon v-if="item.icon" class="menu-icon leaf-icon">
      <component :is="item.icon" />
    </el-icon>
    <!-- Leaf menu label -->
    <span class="menu-label leaf-label">{{ item.permName }}</span>
  </el-menu-item>

  <!-- ========================================
       DISABLED MENU ITEM (no children, no path)
       ======================================== -->
  <el-menu-item
    v-else
    :index="'menu-' + item.id"
    disabled
    class="menu-item-disabled"
    :class="`level-${level || 0}`"
  >
    <div class="menu-item-indicator"></div>
    <el-icon v-if="item.icon" class="menu-icon">
      <component :is="item.icon" />
    </el-icon>
    <span class="menu-label">{{ item.permName }}</span>
  </el-menu-item>
</template>

<script setup lang="ts">
/**
 * MenuItem Component - Recursive Menu Item Renderer
 *
 * PURPOSE:
 * This component recursively renders menu items based on their structure.
 * It intelligently decides how to render each item:
 * 1. Parent items (with children) → el-sub-menu (expandable group)
 * 2. Leaf items (with path, no children) → el-menu-item (clickable link)
 * 3. Disabled items (no path, no children) → el-menu-item (disabled placeholder)
 *
 * IMPROVEMENTS:
 * - Visual hierarchy through indentation
 * - Font size variation by nesting level
 * - Color/opacity changes for child items
 * - Left side indicator bar for active states
 * - Clear parent-child visual distinction
 */

import { defineProps, defineAsyncComponent } from "vue";

const { item, level } = defineProps({
  item: {
    type: Object,
    required: true,
  },
  level: {
    type: Number,
    default: 0,
  },
});

const MenuItem = defineAsyncComponent(() => import("./MenuItem.vue"));
</script>

<style scoped lang="scss">
/**
 * Styling for menu items with improved parent-child visual distinction
 */

// 颜色和尺寸变量
$parent-text-color: #1a1a1a;
$child-text-color: #404040;
$child-text-color-level-1: #666666;
$child-text-color-level-2: #888888;
$indicator-color: #409eff;
$parent-padding: 20px;
$indent-unit: 18px;
$parent-height: 50px;
$child-height: 40px;

.menu-item-parent {
  // 父菜单项样式
  :deep(.el-sub-menu__title) {
    height: $parent-height !important;
    line-height: $parent-height !important;
    padding: 0 $parent-padding !important;
    font-weight: 500;
    font-size: 15px;
    color: $parent-text-color;
    transition: all 0.3s ease;
    letter-spacing: 0.5px;

    &:hover {
      background-color: rgba(64, 158, 255, 0.08) !important;
      font-weight: 600;
      letter-spacing: 1px;
    }
  }

  .parent-icon {
    font-size: 18px;
    margin-right: 12px;
    opacity: 1;
    transition: all 0.3s ease;
  }

  .parent-label {
    font-weight: 500;
    letter-spacing: 0.3px;
  }
}

.menu-item-leaf {
  // 叶子菜单项（可点击）
  color: $child-text-color !important;
  font-size: 14px;
  position: relative;
  transition: all 0.3s ease;
  height: $child-height !important;
  line-height: $child-height !important;

  &:hover {
    background-color: rgba(64, 158, 255, 0.08) !important;
    color: #1a1a1a !important;

    .leaf-icon {
      opacity: 1;
    }

    .menu-item-indicator {
      opacity: 0.5;
    }
  }

  &:is(.is-active) {
    background-color: rgba(64, 158, 255, 0.15) !important;
    color: #409eff !important;

    .menu-item-indicator {
      background-color: $indicator-color;
      transform: scaleY(1);
      opacity: 1;
    }

    .leaf-icon {
      color: #409eff;
      opacity: 1;
    }
  }

  // 第一层子菜单 (父菜单下直接子项)
  &.level-0 {
    padding-left: $parent-padding + $indent-unit * 0.8 !important;
    font-size: 14px;
    color: $child-text-color !important;

    .leaf-icon {
      font-size: 16px;
      opacity: 0.85;
    }
  }

  // 第二层子菜单
  &.level-1 {
    padding-left: $parent-padding + $indent-unit * 1.6 !important;
    font-size: 13px;
    color: $child-text-color-level-1 !important;

    .leaf-icon {
      font-size: 15px;
      opacity: 0.75;
    }
  }

  // 第三层子菜单
  &.level-2 {
    padding-left: $parent-padding + $indent-unit * 2.4 !important;
    font-size: 12px;
    color: $child-text-color-level-2 !important;

    .leaf-icon {
      font-size: 14px;
      opacity: 0.65;
    }
  }

  // 第四层及以上
  &.level-3,
  &.level-4,
  &.level-5 {
    padding-left: $parent-padding + $indent-unit * 3.2 !important;
    font-size: 12px;
    color: $child-text-color-level-2 !important;

    .leaf-icon {
      font-size: 14px;
      opacity: 0.65;
    }
  }
}

.menu-item-disabled {
  // 禁用菜单项
  color: #cccccc !important;
  font-size: 14px;
  cursor: not-allowed !important;
  height: $child-height !important;
  line-height: $child-height !important;

  &.level-0 {
    padding-left: $parent-padding + $indent-unit * 0.8 !important;
  }

  &.level-1 {
    padding-left: $parent-padding + $indent-unit * 1.6 !important;
    font-size: 13px;
  }

  &.level-2 {
    padding-left: $parent-padding + $indent-unit * 2.4 !important;
    font-size: 12px;
  }

  &.level-3,
  &.level-4,
  &.level-5 {
    padding-left: $parent-padding + $indent-unit * 3.2 !important;
    font-size: 12px;
  }

  :deep(.el-icon) {
    opacity: 0.5;
  }
}

// 左侧指示器样式 - 用于表示活跃状态
.menu-item-indicator {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%) scaleY(0);
  width: 3px;
  height: 60%;
  background-color: transparent;
  border-radius: 0 2px 2px 0;
  opacity: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.menu-icon {
  margin-right: 10px;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.leaf-icon {
  font-size: 16px;
  opacity: 0.8;
  transition: all 0.3s ease;
}

.menu-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: all 0.3s ease;
  flex-grow: 1;
}

.parent-label {
  font-weight: 500;
}

.leaf-label {
  font-weight: normal;
}
</style>
