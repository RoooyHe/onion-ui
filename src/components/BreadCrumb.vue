<!-- src/components/BreadCrumb.vue -->
<template>
  <el-breadcrumb class="breadcrumb-container" separator="/">
    <transition-group name="breadcrumb">
      <el-breadcrumb-item
          v-for="(item, index) in breadcrumbs"
          :key="item.path"
      >
        <span
            v-if="index === breadcrumbs.length - 1"
            class="no-redirect"
        >
          {{ item.name }}
        </span>
        <a
            v-else
            @click.prevent="handleLink(item)"
            class="redirect-link"
        >
          {{ item.name }}
        </a>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const breadcrumbs = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)

  // 添加首页
  const first = matched[0]
  if (first && first.name !== 'Home') {
    matched.unshift({
      path: '/home',
      meta: { title: '首页' }
    } as any)
  }

  return matched.map(item => ({
    path: item.path,
    name: (item.meta?.title as string) || ''
  }))
})

const handleLink = (item: { path: string }) => {
  router.push(item.path)
}
</script>

<style scoped lang="scss">
.breadcrumb-container {
  display: inline-block;
  font-size: 14px;

  :deep(.el-breadcrumb__inner) {
    a {
      font-weight: 400 !important;
      color: #606266 !important;

      &:hover {
        color: #409eff !important;
      }
    }

    .no-redirect {
      color: #909399 !important;
      cursor: text;
    }
  }
}

// 动画效果
.breadcrumb-enter-active,
.breadcrumb-leave-active {
  transition: all 0.3s;
}

.breadcrumb-enter-from,
.breadcrumb-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.breadcrumb-leave-active {
  position: absolute;
}
</style>
