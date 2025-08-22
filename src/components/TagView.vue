<template>
  <div class="tags-view-container">
    <div class="tags-view-wrapper">
      <ScrollPane ref="scrollPaneRef">
        <el-tag
            v-for="tag in tagsViewStore.tags"
            :key="tag.path"
            :closable="tagsViewStore.tags.length > 1"
            :effect="tag.path === route.path ? 'dark' : 'plain'"
            :type="tag.path === route.path ? 'primary' : 'info'"
            @close="handleClose(tag)"
            @click="handleClick(tag)"
            class="tags-view-item"
            :data-path="tag.path"
        >
          <el-icon
              v-if="tag.meta?.icon"
              class="tag-icon"
          >
            <component :is="tag.meta.icon"/>
          </el-icon>
          <span class="tag-text">{{ tag.name }}</span>
          <el-icon
              v-if="tag.path === route.path"
              class="tag-current-icon"
          >
            <ArrowRightBold/>
          </el-icon>
        </el-tag>
      </ScrollPane>
    </div>
  </div>
</template>

<script setup lang="ts">
import {useRoute, useRouter} from 'vue-router'
import {nextTick, onMounted, watch} from 'vue'
import {ElMessage} from 'element-plus'
import {ArrowRightBold} from '@element-plus/icons-vue'
import ScrollPane from '@/components/ScrollPane.vue'
import {useTagsViewStore} from '@/store/tagView.ts'
import type {TagItem} from '@/types/tags.ts'

const router = useRouter()
const route = useRoute()
const tagsViewStore = useTagsViewStore()
const scrollPaneRef = ref<InstanceType<typeof ScrollPane> | null>(null)

/**
 * 处理标签点击事件
 */
const handleClick = (tag: TagItem): void => {
  if (tag.path !== route.path) {
    router.push(tag.path).catch(error => {
      console.error('标签页跳转失败:', error)
      ElMessage.error('页面跳转失败')
    })
  }
}

/**
 * 处理标签关闭事件
 */
const handleClose = (tag: TagItem): void => {
  const isCurrent = route.path === tag.path
  tagsViewStore.removeTag(tag)

  // 如果关闭的是当前页，自动切换到其他标签
  if (isCurrent && tagsViewStore.tags.length > 0) {
    const currentIndex = tagsViewStore.tags.findIndex(t => t.path === tag.path)
    let targetTag: TagItem

    // 优先切换到右侧标签，如果没有则切换到左侧，最后兜底到第一个
    if (currentIndex < tagsViewStore.tags.length) {
      targetTag = tagsViewStore.tags[currentIndex] || tagsViewStore.tags[0]
    } else {
      targetTag = tagsViewStore.tags[tagsViewStore.tags.length - 1]
    }

    router.push(targetTag.path).catch(error => {
      console.error('标签页切换失败:', error)
      router.push('/home')
    })
  }
}

/**
 * 自动滚动到当前标签
 */
const moveToCurrentTag = (): void => {
  nextTick(() => {
    const currentTag = tagsViewStore.tags.find(tag => tag.path === route.path)
    if (currentTag && scrollPaneRef.value) {
      // 调用ScrollPane组件的moveToTarget方法
      scrollPaneRef.value.moveToTarget(document.querySelector(`[data-path="${currentTag.path}"]`))
    }
  })
}

/**
 * 初始化标签页
 */
const initTags = (): void => {
  // 添加首页标签
  tagsViewStore.addTag({
    path: '/home',
    name: '首页',
    meta: {
      title: '首页',
      icon: 'HomeFilled'
    }
  })
}

// 组件挂载时初始化
onMounted(() => {
  initTags()
  moveToCurrentTag()
})

// 监听路由变化，自动添加标签页
watch(
    () => route.path,
    () => {
      if (route.name) {
        tagsViewStore.addTag({
          path: route.path,
          name: (route.meta.title as string) || (route.name as string),
          meta: route.meta
        })
      }
      moveToCurrentTag()
    },
    {immediate: true}
)

// 监听标签变化，同步到本地存储
watch(
    () => tagsViewStore.tags,
    () => {
      tagsViewStore.saveTags()
    },
    {deep: true}
)
</script>

<style scoped lang="scss">
.tags-view-container {
  height: 34px;
  width: 100%;
  background: #fff;
  border-bottom: 1px solid #d8dce5;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.12);
  position: relative;
  z-index: 10;

  .tags-view-wrapper {
    height: 100%;
    overflow: hidden;

    :deep(.scroll-container) {
      height: 100%;
      white-space: nowrap;
      position: relative;
    }

    .tags-view-item {
      display: inline-flex;
      align-items: center;
      height: 26px;
      line-height: 26px;
      border: 1px solid #d8dce5;
      border-radius: 2px;
      color: #495060;
      background: #fff;
      padding: 0 8px;
      font-size: 12px;
      margin-top: 4px;
      margin-left: 5px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);

      &:first-of-type {
        margin-left: 15px;
      }

      &:last-of-type {
        margin-right: 15px;
      }

      .tag-icon {
        margin-right: 4px;
        font-size: 12px;
      }

      .tag-text {
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .tag-current-icon {
        margin-left: 4px;
        font-size: 12px;
        color: #409eff;
      }

      &.el-tag--dark {
        background-color: #409eff;
        border-color: #409eff;
        color: #fff;

        .tag-current-icon {
          color: #fff;
        }
      }

      &.el-tag--plain {
        &:hover {
          color: #409eff;
          border-color: #409eff;
          background-color: #ecf5ff;
        }
      }

      .el-tag__close {
        margin-left: 4px;
        font-size: 12px;
        transform: scale(0.8);
        transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
        color: #606266;

        &:hover {
          background-color: #b4bccc;
          color: #fff;
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .tags-view-container {
    .tags-view-wrapper {
      .tags-view-item {
        max-width: 100px;
        padding: 0 6px;
        margin-left: 3px;

        .tag-text {
          max-width: 80px;
        }
      }
    }
  }
}
</style>
